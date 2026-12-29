import { expect } from "chai";
import { Contract } from "ethers";
import { ethers, provider, owner, signer1, signer2, signer3 } from "./TestBase.ts";
import { setZCHFBalance } from "../scripts/helpers/setBalance.ts";
import { UNISWAP_QUOTER_V2, UNISWAP_UNIVERSAL_ROUTER, ZCHF_ADDRESS } from "./Fixtures.ts";

// Tests for contracts/investment/DirectInvestment.sol + PaymentHub.sol.
//
// DirectInvestment (v10) is the successor to the old Brokerbot. It is BUY-ONLY: this suite
// ports the surviving Brokerbot functionality (pricing, settings, owner settlement, on-chain
// buy via PaymentHub) and drops what was removed (selling, getShares binary search, drift,
// keep-ether). The token being sold is a Shares instance; the payment currency is the real
// forked ZCHF (a plain ERC20), funded via storage manipulation.

const TERMS = "https://test.com/terms";
const PRICE = 1000n;
const INCREMENT = 10n;

async function deployShares(symbol: string, name: string): Promise<Contract> {
  const Shares = await ethers.getContractFactory("contracts/shares/base/Shares.sol:Shares");
  const s = await Shares.deploy(symbol, name, TERMS, owner);
  await s.waitForDeployment();
  return s as unknown as Contract;
}

async function deployPaymentHub(): Promise<Contract> {
  // The swap paths are exercised in Routing.ts; this suite only pays in base currency.
  const PaymentHub = await ethers.getContractFactory("contracts/investment/PaymentHub.sol:PaymentHub");
  const hub = await PaymentHub.deploy(owner, UNISWAP_QUOTER_V2, UNISWAP_UNIVERSAL_ROUTER);
  await hub.waitForDeployment();
  return hub as unknown as Contract;
}

async function deployDirectInvestment(token: Contract, base: Contract, paymentHub: string): Promise<Contract> {
  const DI = await ethers.getContractFactory("contracts/investment/DirectInvestment.sol:DirectInvestment");
  const di = await DI.deploy(token, PRICE, INCREMENT, base, owner, paymentHub);
  await di.waitForDeployment();
  return di as unknown as Contract;
}

// Plants a fake token that answers every call by calling `target` with `payload`: it returns true if that call
// succeeds and bubbles the revert if it fails. Hand-assembled runtime bytecode, since the repo has no test contracts:
//   codecopy(0, 0x39, len); ok = call(gas, target, 0, 0, len, 0, 0); returndatacopy(0, 0, returndatasize)
//   if (!ok) revert(0, returndatasize); mstore(0, 1); return(0, 32)
async function plantReentrantToken(target: string, payload: string): Promise<string> {
  const address = "0x000000000000000000000000000000000000bEEF";
  const len = ethers.toBeHex(ethers.dataLength(payload), 2).slice(2);
  const code = "0x61" + len + "6100395f39" + "5f5f61" + len + "5f5f73" + target.slice(2) + "5af1"
    + "3d5f5f3e" + "603057" + "3d5ffd" + "5b60015f5260205ff3" + payload.slice(2);
  await provider.request({ method: "hardhat_setCode", params: [address, code] });
  return address;
}

// Reference implementation of the arithmetic series price, to cross-check getBuyPrice.
function expectedBuyPrice(shares: bigint): bigint {
  let total = 0n;
  let priceForShare = PRICE;
  for (let i = 0n; i < shares; i++) {
    total += priceForShare;
    priceForShare += INCREMENT;
  }
  return total;
}

describe("DirectInvestment (investment/DirectInvestment.sol)", function () {
  let token: Contract;   // the share token being sold (a real Shares securities token)
  let base: Contract;    // the payment currency (a plain ERC20)
  let hub: Contract;
  let di: Contract;

  beforeEach(async () => {
    token = await deployShares("TKN", "Token Shares");
    base = await ethers.getContractAt("contracts/ERC20/IERC20.sol:IERC20", ZCHF_ADDRESS);
    hub = await deployPaymentHub();
    di = await deployDirectInvestment(token, base, await hub.getAddress());
    // Give the DirectInvestment contract inventory to sell.
    await token.connect(owner).mint(di, 100000n);
  });

  describe("Deployment & params", function () {
    it("exposes constructor params", async () => {
      expect(await di.token()).to.equal(await token.getAddress());
      expect(await di.base()).to.equal(await base.getAddress());
      expect(await di.price()).to.equal(PRICE);
      expect(await di.increment()).to.equal(INCREMENT);
      expect(await di.owner()).to.equal(await owner.getAddress());
      expect(await di.paymenthub()).to.equal(await hub.getAddress());
      expect(await di.VERSION()).to.equal(11n);
      expect(await di.cryptoBuyingEnabled()).to.equal(true);
    });

    it("emits PriceSet with the constructor price", async () => {
      await expect(di.deploymentTransaction()).to.emit(di, "PriceSet").withArgs(PRICE, INCREMENT);
    });
  });

  describe("Pricing (getBuyPrice)", function () {
    it("prices 0 and 1 share", async () => {
      expect(await di.getBuyPrice(0n)).to.equal(0n);
      expect(await di.getBuyPrice(1n)).to.equal(PRICE);
    });

    it("prices an arithmetic series with increment", async () => {
      for (const n of [2n, 5n, 17n, 100n, 999n]) {
        expect(await di.getBuyPrice(n)).to.equal(expectedBuyPrice(n));
      }
    });

    it("prices linearly with no increment", async () => {
      await di.connect(owner).setPrice(PRICE, 0n);
      for (const n of [2n, 50n, 1000n]) {
        expect(await di.getBuyPrice(n)).to.equal(PRICE * n);
      }
    });
  });

  describe("Settings", function () {
    it("setPrice is owner-only and updates state", async () => {
      await expect(di.connect(signer1).setPrice(5n, 1n)).to.revert(ethers);
      await di.connect(owner).setPrice(5n, 1n);
      expect(await di.price()).to.equal(5n);
      expect(await di.increment()).to.equal(1n);
    });

    it("setPaymentHub is owner-only", async () => {
      await expect(di.connect(signer1).setPaymentHub(signer1)).to.revert(ethers);
      await di.connect(owner).setPaymentHub(signer1);
      expect(await di.paymenthub()).to.equal(await signer1.getAddress());
    });

    it("setEnabled toggles crypto buying (owner-only)", async () => {
      await expect(di.connect(signer1).setEnabled(false)).to.revert(ethers);
      await di.connect(owner).setEnabled(false);
      expect(await di.cryptoBuyingEnabled()).to.equal(false);
      expect(await di.settings()).to.equal(0n);
      await di.connect(owner).setEnabled(true);
      expect(await di.cryptoBuyingEnabled()).to.equal(true);
      expect(await di.settings()).to.equal(1n);
    });
  });

  describe("Owner-settled delivery (notifyTradeAndTransfer)", function () {
    it("delivers shares and bumps the price (owner-only)", async () => {
      const priceBefore = await di.price();
      await expect(di.connect(signer1).notifyTradeAndTransfer(signer1, 10n, 0n, "0x")).to.revert(ethers);
      await di.connect(owner).notifyTradeAndTransfer(signer1, 10n, 0n, "0x");
      expect(await token.balanceOf(signer1)).to.equal(10n);
      expect(await di.price()).to.equal(priceBefore + 10n * INCREMENT);
    });

    it("settles while crypto buying is disabled", async () => {
      await di.connect(owner).setEnabled(false);
      await di.connect(owner).notifyTradeAndTransfer(signer1, 10n, 0n, "0x");
      await di.connect(owner).notifyTradesAndTransfer([signer2, signer3], [1n, 2n], [0n, 0n], ["0x", "0x"]);
      expect(await token.balanceOf(signer1)).to.equal(10n);
      expect(await token.balanceOf(signer2)).to.equal(1n);
      expect(await token.balanceOf(signer3)).to.equal(2n);
    });

    it("rejects a batch with arrays of different lengths", async () => {
      await expect(di.connect(owner).notifyTradesAndTransfer([signer2, signer3], [1n], [0n, 0n], ["0x", "0x"]))
        .to.be.revertedWithCustomError(di, "DirectInvestment_ArrayLengthMismatch");
      await expect(di.connect(owner).notifyTradesAndTransfer([signer2], [1n], [0n, 0n], ["0x"]))
        .to.be.revertedWithCustomError(di, "DirectInvestment_ArrayLengthMismatch");
      await expect(di.connect(owner).notifyTradesAndTransfer([signer2], [1n], [0n], ["0x", "0x"]))
        .to.be.revertedWithCustomError(di, "DirectInvestment_ArrayLengthMismatch");
    });
  });

  describe("On-chain buy via PaymentHub", function () {
    it("buys shares paying in base currency", async () => {
      const amountShares = 10n;
      const buyPrice = await di.getBuyPrice(amountShares);

      // Fund the buyer with base currency and approve the hub.
      await setZCHFBalance(await signer1.getAddress(), buyPrice);
      await base.connect(signer1).approve(hub, buyPrice);

      await hub.connect(signer1).payFromBaseCurrencyAndNotify(di, amountShares, buyPrice, "0x");

      expect(await token.balanceOf(signer1)).to.equal(amountShares);
      expect(await base.balanceOf(signer1)).to.equal(0n);
      expect(await base.balanceOf(di)).to.equal(buyPrice);
    });

    it("reverts when the price rose above maxPrice", async () => {
      const maxPrice = await di.getBuyPrice(5n);
      await setZCHFBalance(await signer1.getAddress(), maxPrice * 2n);
      await base.connect(signer1).approve(hub, maxPrice * 2n);

      await di.connect(owner).setPrice(PRICE + 1n, INCREMENT);
      await expect(hub.connect(signer1).payFromBaseCurrencyAndNotify(di, 5n, maxPrice, "0x"))
        .to.be.revertedWithCustomError(hub, "PaymentHub_PriceExceedsMaximum").withArgs(maxPrice + 5n, maxPrice);
    });

    it("reverts when crypto buying is disabled", async () => {
      await di.connect(owner).setEnabled(false);
      const buyPrice = await di.getBuyPrice(5n);
      await setZCHFBalance(await signer1.getAddress(), buyPrice);
      await base.connect(signer1).approve(hub, buyPrice);
      await expect(hub.connect(signer1).payFromBaseCurrencyAndNotify(di, 5n, buyPrice, "0x"))
        .to.be.revertedWithCustomError(di, "DirectInvestment_CryptoBuyingDisabled");
    });
  });

  describe("PaymentHub.multiPay", function () {
    it("pays each recipient its amount", async () => {
      await setZCHFBalance(await signer1.getAddress(), 30n);
      await base.connect(signer1).approve(hub, 30n);
      // other test files share the forked ZCHF state, so compare deltas rather than absolute balances
      const before2 = await base.balanceOf(signer2);
      const before3 = await base.balanceOf(signer3);

      await hub.connect(signer1).multiPay(base, [signer2, signer3], [10n, 20n]);

      expect(await base.balanceOf(signer2)).to.equal(before2 + 10n);
      expect(await base.balanceOf(signer3)).to.equal(before3 + 20n);
      expect(await base.balanceOf(signer1)).to.equal(0n);
    });

    it("reverts when there are more amounts than recipients", async () => {
      await expect(hub.connect(signer1).multiPay(base, [signer2], [10n, 20n]))
        .to.be.revertedWithCustomError(hub, "PaymentHub_ArrayLengthMismatch");
    });

    it("reverts when there are more recipients than amounts", async () => {
      await expect(hub.connect(signer1).multiPay(base, [signer2, signer3], [10n]))
        .to.be.revertedWithCustomError(hub, "PaymentHub_ArrayLengthMismatch");
    });
  });

  describe("PaymentHub.setEnabled", function () {
    it("is enabled after deployment", async () => {
      expect(await hub.enabled()).to.equal(true);
    });

    it("is owner-only", async () => {
      await expect(hub.connect(signer1).setEnabled(false)).to.be.revertedWithCustomError(hub, "Ownable_NotOwner");
      await expect(hub.connect(owner).setEnabled(false)).to.emit(hub, "EnabledSet").withArgs(false);
      expect(await hub.enabled()).to.equal(false);
    });

    it("blocks every payment function while disabled", async () => {
      await hub.connect(owner).setEnabled(false);
      await expect(hub.connect(signer1).payFromBaseCurrencyAndNotify(di, 5n, 0n, "0x"))
        .to.be.revertedWithCustomError(hub, "PaymentHub_Disabled");
      await expect(hub.connect(signer1).payFromOtherCurrencyAndNotify(di, 5n, base, 0n, "0x", 0n, "0x"))
        .to.be.revertedWithCustomError(hub, "PaymentHub_Disabled");
      await expect(hub.connect(signer1).payFromEtherAndNotify(di, 5n, "0x", 0n, "0x", { value: 1n }))
        .to.be.revertedWithCustomError(hub, "PaymentHub_Disabled");
      await expect(hub.connect(signer1).multiPay(base, [signer2], [10n]))
        .to.be.revertedWithCustomError(hub, "PaymentHub_Disabled");
    });

    it("works again after being re-enabled", async () => {
      await hub.connect(owner).setEnabled(false);
      await expect(hub.connect(owner).setEnabled(true)).to.emit(hub, "EnabledSet").withArgs(true);
      const buyPrice = await di.getBuyPrice(5n);
      await setZCHFBalance(await signer1.getAddress(), buyPrice);
      await base.connect(signer1).approve(hub, buyPrice);
      await hub.connect(signer1).payFromBaseCurrencyAndNotify(di, 5n, buyPrice, "0x");
      expect(await token.balanceOf(signer1)).to.equal(5n);
    });
  });

  describe("PaymentHub reentrancy lock", function () {
    it("blocks every payment function while a payment is running", async () => {
      const diAddress = await di.getAddress();
      const payloads = [
        hub.interface.encodeFunctionData("payFromBaseCurrencyAndNotify", [diAddress, 5n, 0n, "0x"]),
        hub.interface.encodeFunctionData("payFromOtherCurrencyAndNotify", [diAddress, 5n, ZCHF_ADDRESS, 0n, "0x", 0n, "0x"]),
        hub.interface.encodeFunctionData("payFromEtherAndNotify", [diAddress, 5n, "0x", 0n, "0x"]),
        hub.interface.encodeFunctionData("multiPay", [ZCHF_ADDRESS, [], []]),
      ];
      for (const payload of payloads) {
        const evil = await plantReentrantToken(await hub.getAddress(), payload);
        await expect(hub.connect(signer1).multiPay(evil, [signer2], [1n]))
          .to.be.revertedWithCustomError(hub, "PaymentHub_Reentrancy");
      }
    });

    it("blocks a purchase nested in the payment token of another purchase", async () => {
      const nested = hub.interface.encodeFunctionData("payFromBaseCurrencyAndNotify", [await di.getAddress(), 5n, ethers.MaxUint256, "0x"]);
      const evil = await plantReentrantToken(await hub.getAddress(), nested);
      const path = ethers.solidityPacked(["address", "uint24", "address"], [ZCHF_ADDRESS, 500, evil]);
      await expect(hub.connect(signer1).payFromOtherCurrencyAndNotify(di, 5n, evil, 1n, path, 0n, "0x"))
        .to.be.revertedWithCustomError(hub, "PaymentHub_Reentrancy");
    });
  });

  describe("processIncoming exact-payment guard (the relocated price-bug fix)", function () {
    let diHubbed: Contract;
    beforeEach(async () => {
      // Deploy a DI whose paymentHub is an EOA so we can call processIncoming directly.
      diHubbed = await deployDirectInvestment(token, base, await signer3.getAddress());
      await token.connect(owner).mint(diHubbed, 10000n);
    });

    it("delivers shares for the exact price", async () => {
      const exact = await diHubbed.getBuyPrice(7n);
      await diHubbed.connect(signer3).processIncoming(signer1, 7n, exact, "0x");
      expect(await token.balanceOf(signer1)).to.equal(7n);
    });

    it("reverts on underpayment (amount != exact buy price)", async () => {
      const exact = await diHubbed.getBuyPrice(7n);
      await expect(diHubbed.connect(signer3).processIncoming(signer1, 7n, exact - 1n, "0x")).to.revert(ethers);
    });

    it("rejects callers other than the payment hub", async () => {
      const exact = await diHubbed.getBuyPrice(7n);
      await expect(diHubbed.connect(signer1).processIncoming(signer1, 7n, exact, "0x")).to.revert(ethers);
    });
  });

  describe("migrate", function () {
    it("moves token and base balances to a successor and disables crypto buying", async () => {
      await setZCHFBalance(await di.getAddress(), 555n);
      const successor = await deployDirectInvestment(token, base, await hub.getAddress());

      const tokenBal = await token.balanceOf(di);
      await expect(di.connect(owner).migrate(successor)).to.emit(di, "SettingsChange").withArgs(0n);

      expect(await token.balanceOf(successor)).to.equal(tokenBal);
      expect(await base.balanceOf(successor)).to.equal(555n);
      expect(await di.cryptoBuyingEnabled()).to.equal(false);
    });
  });
});
