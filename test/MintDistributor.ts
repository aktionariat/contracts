import { expect } from "chai";
import { Contract } from "ethers";
import { connection, ethers, signer1, signer2, signer3 } from "./TestBase.ts";
import { setBalance } from "../scripts/helpers/setBalance.ts";
import { getImpersonatedSigner } from "../scripts/helpers/getImpersonatedSigner.ts";

// Tests for contracts/utils/MintDistributor.sol against the real tokens on the mainnet fork, with their owning
// multisigs impersonated: REALU (old allowlist shares without wrapper) and AKS with its wrapper DAKS. Neither has
// mintMany. SUN with its wrapper SUNS is the generation in between (recovery hub, no batch mint); SUNS also stands in
// as the wrapper of another token. Balances are asserted as deltas.

const REALU = "0x553C7f9C780316FC1D34b8e14ac2465Ab22a090B";
const AKS = "0xcB58EC733Ab0d96216B048bf7C3209d6c184D7c3";
const DAKS = "0x6f38e0f1a73c96cB3f42598613EA3474F09cB200";
const SUN = "0x5f4B3c5535252eC49932B36741D04f33696209e5";
const SUNS = ethers.getAddress("0x54aff8d1b5825942ba86cd1868b0a92b252892c8");

const TOKEN_ABI = [
  "function owner() view returns (address)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function allowance(address, address) view returns (uint256)",
  "function transfer(address, uint256) returns (bool)",
  "function transferFrom(address, address, uint256) returns (bool)",
  "function approve(address, uint256) returns (bool)",
  "function recovery() view returns (address)",
  "function mint(address, uint256)",
  "function mintAndCall(address shareholder, address callee, uint256 amount, bytes data)",
  "function mintNumberedAndCall(address shareholder, address callee, uint256 firstShareNumber, uint256 lastShareNumber, bytes data)",
  "function totalShares() view returns (uint256)",
  "function totalValidSupply() view returns (uint256)",
  "function setTotalShares(uint256)",
  "function transferAndCall(address recipient, uint256 amount, bytes data) returns (bool)",
  "function canReceiveFromAnyone(address) view returns (bool)",
  "event Transfer(address indexed from, address indexed to, uint256 value)",
];

const CLAIM_ABI = ["function declareLost(address collateralType, address lostAddress)"];
const HUB_ABI = ["function declareLost(address token, address collateralType, address lostAddress)"];

const ZERO = ethers.ZeroAddress;

function encode(wrapper: string, recipients: string[], amounts: bigint[]): string {
  return ethers.AbiCoder.defaultAbiCoder().encode(["address", "address[]", "uint256[]"], [wrapper, recipients, amounts]);
}

function sum(amounts: bigint[]): bigint {
  return amounts.reduce((a, b) => a + b, 0n);
}

function wallets(count: number): string[] {
  return Array.from({ length: count }, (_, i) => ethers.Wallet.createRandom().address);
}

describe("MintDistributor", function () {
  let distributor: Contract;
  let address: string;
  let realu: Contract, aks: Contract, daks: Contract, sun: Contract, suns: Contract;
  let realuOwner: any, aksOwner: any, sunOwner: any;
  let recipients: string[];

  before(async function () {
    const factory = await ethers.getContractFactory("MintDistributor");
    distributor = (await factory.deploy()) as unknown as Contract;
    await distributor.waitForDeployment();
    address = await distributor.getAddress();
    realu = new Contract(REALU, TOKEN_ABI, ethers.provider);
    aks = new Contract(AKS, TOKEN_ABI, ethers.provider);
    daks = new Contract(DAKS, TOKEN_ABI, ethers.provider);
    sun = new Contract(SUN, TOKEN_ABI, ethers.provider);
    suns = new Contract(SUNS, TOKEN_ABI, ethers.provider);
    sunOwner = await getImpersonatedSigner(await sun.owner(), connection);
    await setBalance(sunOwner.address, ethers.parseEther("10"));
    if ((await sun.totalShares()) < (await sun.totalValidSupply()) + 1000n) {
      await sun.connect(sunOwner).setTotalShares((await sun.totalValidSupply()) + 1000n);
    }
    realuOwner = await getImpersonatedSigner(await realu.owner(), connection);
    aksOwner = await getImpersonatedSigner(await aks.owner(), connection);
    await setBalance(realuOwner.address, ethers.parseEther("10"));
    await setBalance(aksOwner.address, ethers.parseEther("10"));
    recipients = [signer1.address, signer2.address, signer3.address];
  });

  async function balances(token: Contract, holders: string[]): Promise<bigint[]> {
    return Promise.all(holders.map((holder) => token.balanceOf(holder)));
  }

  function mintRealu(amount: bigint, data: string) {
    return realu.connect(realuOwner).mintAndCall(realuOwner.address, address, amount, data);
  }

  function mintAks(amount: bigint, data: string) {
    return aks.connect(aksOwner).mintAndCall(aksOwner.address, address, amount, data);
  }

  describe("without wrapper (REALU)", function () {
    it("hands every recipient its amount and keeps nothing", async function () {
      const amounts = [10n, 20n, 30n];
      const before = await balances(realu, recipients);
      const supply = await realu.totalSupply();
      const held = await realu.balanceOf(address);
      await mintRealu(60n, encode(ZERO, recipients, amounts));
      const after = await balances(realu, recipients);
      expect(after.map((balance, i) => balance - before[i])).to.deep.equal(amounts);
      expect(await realu.totalSupply()).to.equal(supply + 60n);
      expect(await realu.balanceOf(address)).to.equal(held);
    });

    it("leaves the recipients as free as after a direct mint", async function () {
      const direct = ethers.Wallet.createRandom().address;
      await realu.connect(realuOwner).mint(direct, 1n);
      expect(await realu.canReceiveFromAnyone(signer1.address)).to.equal(await realu.canReceiveFromAnyone(direct));
      const stranger = ethers.Wallet.createRandom().address;
      await realu.connect(signer1).transfer(stranger, 1n);
      expect(await realu.balanceOf(stranger)).to.equal(1n);
    });

    it("pays a recipient listed twice both amounts", async function () {
      const before = await realu.balanceOf(signer1.address);
      await mintRealu(5n, encode(ZERO, [signer1.address, signer1.address], [2n, 3n]));
      expect(await realu.balanceOf(signer1.address)).to.equal(before + 5n);
    });

    it("distributes a batch of 50", async function () {
      const many = wallets(50);
      const amounts = many.map((_, i) => BigInt(i + 1));
      const tx = await mintRealu(sum(amounts), encode(ZERO, many, amounts));
      const receipt = await tx.wait();
      console.log("      gas for 50 recipients without wrapper:", receipt.gasUsed.toString());
      expect(await balances(realu, many)).to.deep.equal(amounts);
    });

    it("refuses a holder who is not the owner", async function () {
      const data = encode(ZERO, [signer2.address], [5n]);
      await expect(realu.connect(signer1).transferAndCall(address, 5n, data))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_NotOwner").withArgs(signer1.address);
    });

    it("refuses a mint that names another address as sender", async function () {
      const data = encode(ZERO, [signer2.address], [5n]);
      await expect(realu.connect(realuOwner).mintAndCall(signer1.address, address, 5n, data))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_NotOwner").withArgs(signer1.address);
    });

    it("takes no ether", async function () {
      const data = encode(ZERO, [signer2.address], [5n]);
      await expect(signer1.sendTransaction({ to: address, value: 1n })).to.be.revert(ethers);
      await expect(distributor.connect(signer1).onTokenTransfer(signer1.address, 5n, data, { value: 1n })).to.be.rejected;
      expect(await ethers.provider.getBalance(address)).to.equal(0n);
    });

    it("refuses a direct call", async function () {
      const data = encode(ZERO, [signer2.address], [5n]);
      await expect(distributor.connect(signer1).onTokenTransfer(signer1.address, 5n, data)).to.be.revert(ethers);
      await expect(distributor.connect(realuOwner).onTokenTransfer(realuOwner.address, 5n, data)).to.be.revert(ethers);
    });

    it("refuses amounts that do not add up to the mint", async function () {
      await expect(mintRealu(60n, encode(ZERO, recipients, [10n, 20n, 29n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_SumMismatch").withArgs(59n, 60n);
      await expect(mintRealu(60n, encode(ZERO, recipients, [10n, 20n, 31n]))).to.be.revert(ethers);
    });

    it("never touches shares that were sent to it by mistake", async function () {
      await realu.connect(signer1).transfer(address, 7n);
      await expect(mintRealu(60n, encode(ZERO, recipients, [10n, 20n, 31n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_SumMismatch").withArgs(61n, 60n);
      await expect(mintRealu(0n, encode(ZERO, [signer2.address], [7n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_SumMismatch").withArgs(7n, 0n);
      await mintRealu(60n, encode(ZERO, recipients, [10n, 20n, 30n]));
      expect(await realu.balanceOf(address)).to.equal(7n);
    });

    it("refuses lists of different length", async function () {
      await expect(mintRealu(30n, encode(ZERO, recipients, [10n, 20n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_ArrayLengthMismatch");
    });

    it("refuses an empty amount", async function () {
      await expect(mintRealu(30n, encode(ZERO, recipients, [10n, 0n, 20n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_InvalidAmount");
    });

    it("refuses the zero address, itself and the token as recipient", async function () {
      for (const bad of [ZERO, address, REALU]) {
        await expect(mintRealu(30n, encode(ZERO, [signer1.address, bad], [10n, 20n])))
          .to.be.revertedWithCustomError(distributor, "MintDistributor_InvalidRecipient").withArgs(bad);
      }
    });

    it("refuses a wrapper of another token", async function () {
      await expect(mintRealu(30n, encode(DAKS, recipients, [10n, 10n, 10n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_WrongWrapper").withArgs(DAKS);
    });
  });

  describe("with wrapper (AKS into DAKS)", function () {
    it("wraps every recipient its amount as a mint of the wrapper", async function () {
      const amounts = [10n, 20n, 30n];
      const before = await balances(daks, recipients);
      const wrapperSupply = await daks.totalSupply();
      const wrapped = await aks.balanceOf(DAKS);
      const held = await aks.balanceOf(address);
      const base = await balances(aks, recipients);
      const tx = await mintAks(60n, encode(DAKS, recipients, amounts));
      const after = await balances(daks, recipients);
      expect(after.map((balance, i) => balance - before[i])).to.deep.equal(amounts);
      expect(await daks.totalSupply()).to.equal(wrapperSupply + 60n);
      expect(await aks.balanceOf(DAKS)).to.equal(wrapped + 60n);
      expect(await aks.balanceOf(address)).to.equal(held);
      expect(await aks.allowance(address, DAKS)).to.equal(0n);
      for (let i = 0; i < recipients.length; i++) {
        await expect(tx).to.emit(daks, "Transfer").withArgs(ZERO, recipients[i], amounts[i]);
      }
      expect(await balances(aks, recipients)).to.deep.equal(base);
    });

    it("distributes a batch of 50", async function () {
      const many = wallets(50);
      const amounts = many.map((_, i) => BigInt(i + 1));
      const tx = await mintAks(sum(amounts), encode(DAKS, many, amounts));
      const receipt = await tx.wait();
      console.log("      gas for 50 recipients with wrapper:", receipt.gasUsed.toString());
      expect(await balances(daks, many)).to.deep.equal(amounts);
      expect(await aks.allowance(address, DAKS)).to.equal(0n);
    });

    it("hands out the base token when no wrapper is given", async function () {
      const before = await aks.balanceOf(signer1.address);
      await mintAks(5n, encode(ZERO, [signer1.address], [5n]));
      expect(await aks.balanceOf(signer1.address)).to.equal(before + 5n);
    });

    it("refuses a holder who is not the owner", async function () {
      const data = encode(DAKS, [signer2.address], [5n]);
      await expect(aks.connect(signer1).transferAndCall(address, 5n, data))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_NotOwner").withArgs(signer1.address);
    });

    it("refuses a wrapper of another token", async function () {
      await expect(mintAks(30n, encode(SUNS, recipients, [10n, 10n, 10n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_WrongWrapper").withArgs(SUNS);
    });

    it("refuses the wrapper as recipient", async function () {
      await expect(mintAks(30n, encode(DAKS, [signer1.address, DAKS], [10n, 20n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_InvalidRecipient").withArgs(DAKS);
    });

    it("refuses amounts that do not add up and leaves no allowance", async function () {
      await expect(mintAks(60n, encode(DAKS, recipients, [10n, 20n, 29n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_SumMismatch").withArgs(59n, 60n);
      await expect(mintAks(60n, encode(DAKS, recipients, [10n, 20n, 31n]))).to.be.revert(ethers);
      expect(await aks.allowance(address, DAKS)).to.equal(0n);
    });
  });
  describe("with wrapper (SUN into SUNS)", function () {
    it("wraps every recipient its amount as a mint of the wrapper", async function () {
      const amounts = [10n, 20n, 30n];
      const before = await balances(suns, recipients);
      const wrapped = await sun.balanceOf(SUNS);
      const held = await sun.balanceOf(address);
      const tx = await sun.connect(sunOwner).mintAndCall(sunOwner.address, address, 60n, encode(SUNS, recipients, amounts));
      const after = await balances(suns, recipients);
      expect(after.map((balance, i) => balance - before[i])).to.deep.equal(amounts);
      expect(await sun.balanceOf(SUNS)).to.equal(wrapped + 60n);
      expect(await sun.balanceOf(address)).to.equal(held);
      expect(await sun.allowance(address, SUNS)).to.equal(0n);
      for (let i = 0; i < recipients.length; i++) {
        await expect(tx).to.emit(suns, "Transfer").withArgs(ZERO, recipients[i], amounts[i]);
      }
    });

    it("hands out the base token when no wrapper is given", async function () {
      const before = await sun.balanceOf(signer1.address);
      await sun.connect(sunOwner).mintAndCall(sunOwner.address, address, 5n, encode(ZERO, [signer1.address], [5n]));
      expect(await sun.balanceOf(signer1.address)).to.equal(before + 5n);
    });

    it("refuses a holder who is not the owner", async function () {
      await expect(sun.connect(signer1).transferAndCall(address, 5n, encode(SUNS, [signer2.address], [5n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_NotOwner").withArgs(signer1.address);
    });

    it("refuses the wrapper of AKS", async function () {
      await expect(sun.connect(sunOwner).mintAndCall(sunOwner.address, address, 30n, encode(DAKS, recipients, [10n, 10n, 10n])))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_WrongWrapper").withArgs(DAKS);
    });
  });

  // AKS and its generation have mintNumberedAndCall, which mints to the shareholder and still calls the callee.
  // The distributor then received nothing: it reverts when empty, and pays out of stray shares when it holds enough.
  // Only the owner can call it, and the owner can mint at will anyway.
  describe("mintNumberedAndCall of the first generation (AKS)", function () {
    it("reverts when the distributor holds no shares", async function () {
      expect(await aks.balanceOf(address)).to.equal(0n);
      const data = encode(ZERO, [signer2.address], [5n]);
      await expect(aks.connect(aksOwner).mintNumberedAndCall(aksOwner.address, address, 1n, 5n, data)).to.be.revert(ethers);
    });

    it("lets the owner, and only the owner, pay out stray shares", async function () {
      await aks.connect(signer1).transfer(address, 5n);
      const data = encode(ZERO, [signer2.address], [5n]);
      await expect(aks.connect(signer1).mintNumberedAndCall(signer1.address, address, 1n, 5n, data)).to.be.revert(ethers);
      const before = await aks.balanceOf(signer2.address);
      await aks.connect(aksOwner).mintNumberedAndCall(aksOwner.address, address, 1n, 5n, data);
      expect(await aks.balanceOf(signer2.address)).to.equal(before + 5n);
      expect(await aks.balanceOf(address)).to.equal(0n);
    });
  });
  // A recovery claim on the distributor is cleared by its first transfer, which pays it the claimant's collateral,
  // one share per share the distributor held when the claim was made.
  describe("recovery claim on the distributor", function () {
    it("distributes all the same and keeps the collateral", async function () {
      const hubAddress = await realu.recovery();
      const hub = new Contract(hubAddress, HUB_ABI, ethers.provider);
      await realu.connect(realuOwner).mint(signer1.address, 1n);
      await realu.connect(signer1).transfer(address, 1n);
      const held = await realu.balanceOf(address);
      await realu.connect(realuOwner).mint(signer1.address, held);
      await realu.connect(signer1).approve(hubAddress, held);
      await hub.connect(signer1).declareLost(REALU, REALU, address);
      const before = await realu.balanceOf(signer2.address);
      await mintRealu(5n, encode(ZERO, [signer2.address], [5n]));
      expect(await realu.balanceOf(signer2.address)).to.equal(before + 5n);
      expect(await realu.balanceOf(address)).to.equal(held * 2n);
      await mintRealu(5n, encode(ZERO, [signer2.address], [5n]));
      expect(await realu.balanceOf(address)).to.equal(held * 2n);
    });

    it("keeps a claim through wrapping and clears it on the next transfer (SUN)", async function () {
      const hubAddress = await sun.recovery();
      const hub = new Contract(hubAddress, HUB_ABI, ethers.provider);
      await sun.connect(sunOwner).mint(signer1.address, 1n);
      await sun.connect(signer1).transfer(address, 1n);
      const held = await sun.balanceOf(address);
      await sun.connect(sunOwner).mint(signer1.address, held);
      await sun.connect(signer1).approve(hubAddress, held);
      await hub.connect(signer1).declareLost(SUN, SUN, address);
      await sun.connect(sunOwner).mintAndCall(sunOwner.address, address, 5n, encode(SUNS, [signer2.address], [5n]));
      expect(await sun.balanceOf(address)).to.equal(held);
      await sun.connect(sunOwner).mintAndCall(sunOwner.address, address, 5n, encode(ZERO, [signer2.address], [5n]));
      expect(await sun.balanceOf(address)).to.equal(held * 2n);
    });

    it("keeps a claim through wrapping and clears it on the next transfer (AKS)", async function () {
      const claims = new Contract(AKS, CLAIM_ABI, ethers.provider);
      await aks.connect(aksOwner).mint(signer1.address, 1n);
      await aks.connect(signer1).transfer(address, 1n);
      const held = await aks.balanceOf(address);
      await aks.connect(aksOwner).mint(signer1.address, held);
      await aks.connect(signer1).approve(AKS, held);
      await claims.connect(signer1).declareLost(AKS, address);
      await mintAks(5n, encode(DAKS, [signer2.address], [5n]));
      expect(await aks.balanceOf(address)).to.equal(held);
      await mintAks(5n, encode(ZERO, [signer2.address], [5n]));
      expect(await aks.balanceOf(address)).to.equal(held * 2n);
    });

    it("does not count a transfer of nothing by a stranger as a payout", async function () {
      const held = await realu.balanceOf(address);
      await realu.connect(signer3).transferFrom(address, signer2.address, 0n);
      await expect(realu.connect(signer3).transferFrom(address, signer2.address, 1n)).to.be.revert(ethers);
      expect(await realu.balanceOf(address)).to.equal(held);
    });
  });

  describe("reclaim", function () {
    it("refuses anyone but the owner of the token", async function () {
      await expect(distributor.connect(signer1).reclaim(REALU))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_NotOwner").withArgs(signer1.address);
      await expect(distributor.connect(aksOwner).reclaim(REALU))
        .to.be.revertedWithCustomError(distributor, "MintDistributor_NotOwner").withArgs(aksOwner.address);
    });

    it("sends the owner everything the distributor holds of its token", async function () {
      await realu.connect(realuOwner).mint(address, 4n);
      const held = await realu.balanceOf(address);
      const before = await realu.balanceOf(realuOwner.address);
      await distributor.connect(realuOwner).reclaim(REALU);
      expect(await realu.balanceOf(realuOwner.address)).to.equal(before + held);
      expect(await realu.balanceOf(address)).to.equal(0n);
    });

    it("clears a claim and collects its collateral on the second call", async function () {
      const hubAddress = await realu.recovery();
      const hub = new Contract(hubAddress, HUB_ABI, ethers.provider);
      await realu.connect(realuOwner).mint(signer1.address, 2n);
      await distributor.connect(realuOwner).reclaim(REALU);
      await realu.connect(signer1).transfer(address, 1n);
      await realu.connect(signer1).approve(hubAddress, 1n);
      await hub.connect(signer1).declareLost(REALU, REALU, address);
      const before = await realu.balanceOf(realuOwner.address);
      await distributor.connect(realuOwner).reclaim(REALU);
      expect(await realu.balanceOf(address)).to.equal(1n);
      await distributor.connect(realuOwner).reclaim(REALU);
      expect(await realu.balanceOf(realuOwner.address)).to.equal(before + 2n);
      expect(await realu.balanceOf(address)).to.equal(0n);
    });

    it("leaves other tokens alone", async function () {
      await aks.connect(aksOwner).mint(signer1.address, 3n);
      await aks.connect(signer1).transfer(address, 3n);
      const held = await aks.balanceOf(address);
      await distributor.connect(realuOwner).reclaim(REALU);
      expect(await aks.balanceOf(address)).to.equal(held);
      const before = await aks.balanceOf(aksOwner.address);
      await distributor.connect(aksOwner).reclaim(AKS);
      expect(await aks.balanceOf(aksOwner.address)).to.equal(before + held);
    });
  });
});
