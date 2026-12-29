import { expect } from "chai";
import { Contract } from "ethers";
import { connection, ethers, signer1 } from "./TestBase.ts";
import { setBalance } from "../scripts/helpers/setBalance.ts";
import { getImpersonatedSigner } from "../scripts/helpers/getImpersonatedSigner.ts";

// Tests contracts/shares/migration/ERC20Cancelled.sol against real tokens on the mainnet fork, as their deployed code
// differs from the shares in this repo: AKS and DAKS (without oracle), as well as SUN and SUNS (with oracle, only a
// small part of the shares is tokenized). Holders are impersonated, and all changes are rolled back.

const AKS = "0xcB58EC733Ab0d96216B048bf7C3209d6c184D7c3";
const DAKS = "0x6f38e0f1a73c96cB3f42598613EA3474F09cB200";
const SUN = "0x5f4B3c5535252eC49932B36741D04f33696209e5";
const SUNS = ethers.getAddress("0x54aff8d1b5825942ba86cd1868b0a92b252892c8");
const WETH = "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2";
const LARGEST_HOLDER = "0x7497493f6259E2B34D2B8DaBbfDe5a85870c88Fb".toLowerCase();
const SUCCESSOR = "0x000000000000000000000000000000000000bEEF"; // only recorded, never called
const QUORUM = 8000n;
const MESSAGE = "All tokens have been cancelled.";

const AKS_ABI = [
  "event Announcement(string message)",
  "function transferOwnership(address)",
  "function owner() view returns (address)",
  "function totalSupply() view returns (uint256)",
  "function totalShares() view returns (uint256)",
  "function totalValidSupply() view returns (uint256)",
  "function setTotalShares(uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function mintAndCall(address shareholder, address callee, uint256 amount, bytes data)",
];
const DAKS_ABI = [
  "function oracle() view returns (address)",
  "function setOracle(address)",
  "function quorum() view returns (uint256)",
  "function name() view returns (string)",
  "function symbol() view returns (string)",
  "function totalSupply() view returns (uint256)",
  "function balanceOf(address) view returns (uint256)",
  "function approve(address, uint256) returns (bool)",
  "function transfer(address, uint256) returns (bool)",
  "function wrapped() view returns (address)",
  "function offer() view returns (address)",
  "function unwrapConversionFactor() view returns (uint256)",
  "function unwrap(uint256)",
  "function burn(uint256)",
  "function makeAcquisitionOffer(bytes32 salt, uint256 pricePerShare, address currency) payable",
];

describe("ERC20Cancelled without oracle (DAKS)", function () {
  let aks: Contract, daks: Contract, cancelled: Contract;
  let address: string;
  let owner: any, majority: any, minority: any;
  let supply: bigint;
  let unwrapped: bigint; // shares held outside of DAKS, not affected by the cancellation (none on mainnet, but other tests leave some)
  let snapshot: string;

  before(async function () {
    snapshot = await connection.provider.request({ method: "evm_snapshot" }) as string;
    aks = new Contract(AKS, AKS_ABI, ethers.provider);
    daks = new Contract(DAKS, DAKS_ABI, ethers.provider);
    owner = await getImpersonatedSigner(await aks.owner(), connection);
    majority = await getImpersonatedSigner(LARGEST_HOLDER, connection);
    minority = signer1;
    await setBalance(owner.address, ethers.parseEther("10"));
    await setBalance(majority.address, ethers.parseEther("10"));
    await setBalance(minority.address, ethers.parseEther("10"));

    // Mint enough to the largest holder to have some room above the quorum, and a few to the minority.
    const minted = await daks.totalSupply() + 100n;
    if (await aks.totalShares() < await aks.totalValidSupply() + minted) {
      await aks.connect(owner).setTotalShares(await aks.totalValidSupply() + minted);
    }
    await aks.connect(owner).mintAndCall(majority.address, DAKS, minted - 100n, "0x");
    await aks.connect(owner).mintAndCall(minority.address, DAKS, 100n, "0x");

    cancelled = (await (await ethers.getContractFactory("ERC20Cancelled")).deploy(DAKS, SUCCESSOR)) as unknown as Contract;
    await cancelled.waitForDeployment();
    address = await cancelled.getAddress();
    supply = await daks.totalSupply();
    unwrapped = await aks.totalSupply() - await aks.balanceOf(DAKS);
  });

  after(async function () {
    await connection.provider.request({ method: "evm_revert", params: [snapshot] });
  });

  let testSnapshot: string;
  beforeEach(async function () {
    testSnapshot = await connection.provider.request({ method: "evm_snapshot" }) as string;
  });
  afterEach(async function () {
    await connection.provider.request({ method: "evm_revert", params: [testSnapshot] });
  });

  function approve(amount: bigint) {
    return daks.connect(majority).approve(address, amount);
  }

  function cancelOldTokens(holders: string[] = [majority.address]) {
    return cancelled.connect(owner).cancelOldTokens(holders, 0n, "");
  }

  async function expectUntouched(majorityBalance: bigint) {
    expect(await daks.wrapped()).to.equal(AKS);
    expect(await daks.balanceOf(majority.address)).to.equal(majorityBalance);
    expect(await daks.balanceOf(address)).to.equal(0n);
    expect(await cancelled.totalSupply()).to.equal(0n);
    expect(await aks.balanceOf(DAKS)).to.equal(supply);
    expect(await aks.totalSupply()).to.equal(supply + unwrapped);
  }

  it("reads the legacy tokens", async function () {
    expect(await cancelled.SHA()).to.equal(DAKS);
    expect(await cancelled.BASE()).to.equal(AKS);
    expect(await cancelled.successor()).to.equal(SUCCESSOR);
    expect(await cancelled.issuer()).to.equal(owner.address);
    expect(await cancelled.originalOracle()).to.equal(ethers.ZeroAddress);
    expect(await cancelled.name()).to.equal("Cancelled Aktionariat AG Shares");
    expect(await cancelled.symbol()).to.equal("CAKS");
  });

  it("burns all wrapped shares and leaves the minority with wrapped cancelled tokens", async function () {
    const collected = await daks.balanceOf(majority.address);
    const minorityBalance = await daks.balanceOf(minority.address);
    await approve(collected);
    await expect(cancelOldTokens()).to.emit(cancelled, "Cancellation").withArgs(DAKS, AKS, SUCCESSOR);

    expect(await aks.totalSupply()).to.equal(unwrapped);
    expect(await daks.wrapped()).to.equal(address);
    expect(await daks.unwrapConversionFactor()).to.equal(1n);
    expect(await daks.symbol()).to.equal("WCAKS");
    expect(await daks.totalSupply()).to.equal(supply - collected);
    expect(await daks.balanceOf(minority.address)).to.equal(minorityBalance);
    expect(await cancelled.totalSupply()).to.equal(supply - collected);
    expect(await cancelled.balanceOf(DAKS)).to.equal(supply - collected);
    expect(await cancelled.balanceOf(address)).to.equal(0n);
  });

  it("lets the minority burn and unwrap afterwards", async function () {
    await approve(await daks.balanceOf(majority.address));
    await cancelOldTokens();
    const remaining = await cancelled.totalSupply();
    const before = await daks.balanceOf(minority.address);

    await daks.connect(minority).burn(10n);
    expect(await cancelled.totalSupply()).to.equal(remaining - 10n);
    await daks.connect(minority).unwrap(20n);
    expect(await cancelled.balanceOf(minority.address)).to.equal(20n);
    await cancelled.connect(minority).burn(20n);
    expect(await cancelled.totalSupply()).to.equal(remaining - 30n);
    expect(await daks.balanceOf(minority.address)).to.equal(before - 30n);
  });

  it("can only be called by the owner of the share token", async function () {
    await approve(await daks.balanceOf(majority.address));
    await expect(cancelled.connect(minority).cancelOldTokens([majority.address], 0n, ""))
      .to.be.revertedWithCustomError(cancelled, "ERC20InvalidSender").withArgs(minority.address);
  });

  it("succeeds with exactly the quorum and returns everything just below it", async function () {
    const balance = await daks.balanceOf(majority.address);
    const needed = (supply * QUORUM + 9999n) / 10000n;
    await approve(needed - 1n);
    await expect(cancelOldTokens()).to.be.revertedWith("Quorum not reached");
    await expectUntouched(balance);

    await approve(needed);
    await cancelOldTokens();
    expect(await aks.totalSupply()).to.equal(unwrapped);
    expect(await daks.balanceOf(majority.address)).to.equal(balance - needed);
  });

  it("skips holders without approval, duplicates and approvals above the balance", async function () {
    const collected = await daks.balanceOf(majority.address);
    const minorityBalance = await daks.balanceOf(minority.address);
    await approve(ethers.MaxUint256);
    await cancelOldTokens([minority.address, majority.address, majority.address]);
    expect(await daks.balanceOf(minority.address)).to.equal(minorityBalance);
    expect(await daks.totalSupply()).to.equal(supply - collected);
    expect(await aks.totalSupply()).to.equal(unwrapped);
  });

  it("leaves everything untouched if there is an acquisition offer", async function () {
    const balance = await daks.balanceOf(majority.address);
    await approve(balance);
    await daks.connect(minority).makeAcquisitionOffer(ethers.ZeroHash, 1n, WETH, { value: ethers.parseEther("3") });
    expect(await daks.offer()).to.not.equal(ethers.ZeroAddress);
    await expect(cancelOldTokens()).to.be.revert(ethers);
    await expectUntouched(balance);
  });

  it("cannot be repeated", async function () {
    await approve(await daks.balanceOf(majority.address));
    await cancelOldTokens();
    await expect(cancelOldTokens()).to.be.revert(ethers);
  });

  it("announces the cancellation as owner of the share token and returns the ownership", async function () {
    await approve(await daks.balanceOf(majority.address));
    await aks.connect(owner).transferOwnership(address);
    await expect(cancelled.connect(owner).cancelOldTokens([majority.address], 0n, MESSAGE))
      .to.emit(aks, "Announcement").withArgs(MESSAGE);
    expect(await aks.owner()).to.equal(owner.address);
    expect(await aks.totalSupply()).to.equal(unwrapped);
  });

  it("does nothing if it should make an announcement without being the owner", async function () {
    const balance = await daks.balanceOf(majority.address);
    await approve(balance);
    await expect(cancelled.connect(owner).cancelOldTokens([majority.address], 0n, MESSAGE)).to.be.revertedWith("not owner");
    await expectUntouched(balance);
  });

  it("does not support external votes", async function () {
    const balance = await daks.balanceOf(majority.address);
    await approve(balance);
    await expect(cancelled.connect(owner).cancelOldTokens([majority.address], 1n, "")).to.be.revert(ethers);
    await expectUntouched(balance);
  });

  it("returns the ownership to the issuer on request, but to nobody else", async function () {
    await aks.connect(owner).transferOwnership(address);
    await expect(cancelled.connect(minority).returnOwnership())
      .to.be.revertedWithCustomError(cancelled, "ERC20InvalidSender").withArgs(minority.address);
    await cancelled.connect(owner).returnOwnership();
    expect(await aks.owner()).to.equal(owner.address);
  });

  it("returns the ownership after a failed cancellation", async function () {
    await aks.connect(owner).transferOwnership(address);
    await expect(cancelled.connect(owner).cancelOldTokens([majority.address], 0n, MESSAGE)).to.be.revertedWith("Quorum not reached");
    expect(await aks.owner()).to.equal(address);
    await cancelled.connect(owner).returnOwnership();
    expect(await aks.owner()).to.equal(owner.address);
  });

  it("returns the ownership if it is transferred after the cancellation", async function () {
    await approve(await daks.balanceOf(majority.address));
    await cancelOldTokens();
    await aks.connect(owner).transferOwnership(address);
    await cancelled.connect(owner).returnOwnership();
    expect(await aks.owner()).to.equal(owner.address);
  });
});

describe("ERC20Cancelled with oracle (SUNS)", function () {
  let sun: Contract, suns: Contract, cancelled: Contract;
  let address: string;
  let issuer: any, oracle: any;
  let supply: bigint, unwrapped: bigint, collected: bigint, votesNeeded: bigint;
  let snapshot: string;

  // Every test starts from the same state: signer1 has approved its tokens, no roles have been transferred yet.
  beforeEach(async function () {
    snapshot = await connection.provider.request({ method: "evm_snapshot" }) as string;
    sun = new Contract(SUN, AKS_ABI, ethers.provider);
    suns = new Contract(SUNS, DAKS_ABI, ethers.provider);
    issuer = await getImpersonatedSigner(await sun.owner(), connection);
    oracle = await getImpersonatedSigner(await suns.oracle(), connection);
    await setBalance(issuer.address, ethers.parseEther("10"));
    await setBalance(oracle.address, ethers.parseEther("10"));
    await setBalance(signer1.address, ethers.parseEther("10"));

    collected = 1000n;
    if (await sun.totalShares() < await sun.totalValidSupply() + collected) {
      await sun.connect(issuer).setTotalShares(await sun.totalValidSupply() + collected);
    }
    await sun.connect(issuer).mintAndCall(signer1.address, SUNS, collected, "0x");
    collected = await suns.balanceOf(signer1.address);
    supply = await suns.totalSupply();
    unwrapped = await sun.totalSupply() - await sun.balanceOf(SUNS);
    votesNeeded = (await sun.totalShares() * await suns.quorum() + 9999n) / 10000n - collected;

    cancelled = (await (await ethers.getContractFactory("ERC20Cancelled")).deploy(SUNS, SUCCESSOR)) as unknown as Contract;
    await cancelled.waitForDeployment();
    address = await cancelled.getAddress();
    await suns.connect(signer1).approve(address, collected);
  });

  afterEach(async function () {
    await connection.provider.request({ method: "evm_revert", params: [snapshot] });
  });

  async function expectUntouched() {
    expect(await suns.wrapped()).to.equal(SUN);
    expect(await suns.balanceOf(signer1.address)).to.equal(collected);
    expect(await sun.balanceOf(SUNS)).to.equal(supply);
    expect(await cancelled.totalSupply()).to.equal(0n);
  }

  it("cancels everything with external votes and returns both roles", async function () {
    await sun.connect(issuer).transferOwnership(address);
    await suns.connect(oracle).setOracle(address);
    const tx = cancelled.connect(issuer).cancelOldTokens([signer1.address], votesNeeded, MESSAGE);
    await expect(tx).to.emit(cancelled, "Cancellation").withArgs(SUNS, SUN, SUCCESSOR);
    await expect(tx).to.emit(sun, "Announcement").withArgs(MESSAGE);

    expect(await sun.totalSupply()).to.equal(unwrapped);
    expect(await sun.balanceOf(SUNS)).to.equal(0n);
    expect(await suns.wrapped()).to.equal(address);
    expect(await suns.unwrapConversionFactor()).to.equal(1n);
    expect(await suns.totalSupply()).to.equal(supply - collected);
    expect(await cancelled.balanceOf(SUNS)).to.equal(supply - collected);
    expect(await sun.owner()).to.equal(issuer.address);
    expect(await suns.oracle()).to.equal(oracle.address);
  });

  it("leaves everything untouched with one external vote less", async function () {
    await suns.connect(oracle).setOracle(address);
    await expect(cancelled.connect(issuer).cancelOldTokens([signer1.address], votesNeeded - 1n, "")).to.be.revertedWith("quorum");
    await expectUntouched();
    expect(await suns.oracle()).to.equal(address);
  });

  it("cannot count more external votes than there are shares outside of the token", async function () {
    await suns.connect(oracle).setOracle(address);
    const outside = await sun.totalShares() - supply;
    await expect(cancelled.connect(issuer).cancelOldTokens([signer1.address], outside + 1n, "")).to.be.revertedWith("votes");
    await expectUntouched();
  });

  it("cannot count external votes without being the oracle", async function () {
    await expect(cancelled.connect(issuer).cancelOldTokens([signer1.address], votesNeeded, "")).to.be.revertedWith("not oracle");
    await expectUntouched();
  });

  it("returns each role separately if the cancellation is aborted", async function () {
    await sun.connect(issuer).transferOwnership(address);
    await suns.connect(oracle).setOracle(address);
    await expect(cancelled.connect(signer1).returnOracle())
      .to.be.revertedWithCustomError(cancelled, "ERC20InvalidSender").withArgs(signer1.address);
    await cancelled.connect(issuer).returnOwnership();
    expect(await sun.owner()).to.equal(issuer.address);
    expect(await suns.oracle()).to.equal(address);
    await cancelled.connect(issuer).returnOracle();
    expect(await suns.oracle()).to.equal(oracle.address);
    await expectUntouched();
  });
});
