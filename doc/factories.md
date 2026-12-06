# Factories

Documentation for the [AktionariatFactory](../contracts/factories/AktionariatFactory.sol), which deploys the contracts of a company: `Shares`, `SharesUnderAgreement` with its CCIP lockbox and lock-release pool, and optionally a `DirectInvestment` and a `SecondaryMarket`. On other chains it deploys the bridged wrapper with its burn-mint pool, only when the issuer enables that chain.

## Addresses

Every contract is created with CREATE3 ([Create3.sol](../contracts/factories/lib/Create3.sol)): a 16-byte proxy is created with CREATE2 and then runs CREATE, so the address depends only on the factory address and the salt, not on the bytecode or the constructor arguments. The base token's salt is `keccak(ticker, deploymentId)`; the others are `keccak(ticker, deploymentId, suffix)` with one `SALT_SUFFIX_*` constant per contract kind (`SHA`, `DIRECT_INVESTMENT`, `SECONDARY_MARKET`). The wrapper suffix is shared with the bridged token. The `DirectInvestment` and market salts also carry the version their store reports, so an upgraded contract lands on a new address while a second deployment of the same version is refused. `predictCompany(ticker, deploymentId)` returns all addresses for the current store versions; `predictDirectInvestment(ticker, deploymentId, version)` and `predictSecondaryMarket(ticker, deploymentId, version)` predict any version.

Chainlink's pools and the lockbox record `msg.sender` as their owner in the constructor. Under CREATE3 that would be the throwaway proxy, so they are created with CREATE2 ([Create2.sol](../contracts/factories/lib/Create2.sol)) directly by the factory, which then owns them. Their addresses depend on the init code and are therefore chain-specific; `predictCompany` and `predictBridgedPool(ticker, deploymentId)` compute them from the stores and Chainlink settings in place. The pool salt carries the pool store's version, the lockbox is permanent.

The factory itself is deployed through [CreateX](https://github.com/pcaversaccio/createx) (`0xba5Ed099633D3B313e4D5F7bdc1305d3c28ba5Ed`, Hardhat Ignition's `create2` strategy) with a fixed salt that starts with the deployer address, so only the deployer can use it, and with the deployer address as its only constructor argument, so it sits on the same address on every chain. A wrapper deployed on the home chain and its bridged twin deployed on another chain therefore share one address.

On Ethereum mainnet:

| Contract | Address |
|---|---|
| AktionariatFactory | [0xfECa461e385c8fd2db5407d711519b033b3553B5](https://etherscan.io/address/0xfECa461e385c8fd2db5407d711519b033b3553B5#code) |
| PaymentHub | [0x3C5983D86a7BF0b61b20940CE6e3baD54F71E38e](https://etherscan.io/address/0x3C5983D86a7BF0b61b20940CE6e3baD54F71E38e#code) |
| SharesFactory | [0x5eA3643965A5B3d10095Cd77AFA345dBBd557A39](https://etherscan.io/address/0x5eA3643965A5B3d10095Cd77AFA345dBBd557A39#code) |
| SharesUnderAgreementFactory | [0x2FF33e166b3BA6D5e7373a458bc618E1db698F23](https://etherscan.io/address/0x2FF33e166b3BA6D5e7373a458bc618E1db698F23#code) |
| DirectInvestmentFactory | [0xDF36E256143e1E1Ed33f039134B013e38651ebc0](https://etherscan.io/address/0xDF36E256143e1E1Ed33f039134B013e38651ebc0#code) |
| SecondaryMarketFactory | [0xbfc3E82AF8cF14d45bCe572404D989B8e90360f4](https://etherscan.io/address/0xbfc3E82AF8cF14d45bCe572404D989B8e90360f4#code) |
| LockReleaseTokenPoolFactory | [0xA0717678b5F2d1969b730C37F8A2BF8577CE5Bf8](https://etherscan.io/address/0xA0717678b5F2d1969b730C37F8A2BF8577CE5Bf8#code) |

On Optimism, Polygon and Base the factory sits on the same address, with the two stores a bridged token needs:

| Contract | Address |
|---|---|
| AktionariatFactory | 0xfECa461e385c8fd2db5407d711519b033b3553B5 ([Optimism](https://optimistic.etherscan.io/address/0xfECa461e385c8fd2db5407d711519b033b3553B5#code), [Polygon](https://polygonscan.com/address/0xfECa461e385c8fd2db5407d711519b033b3553B5#code), [Base](https://basescan.org/address/0xfECa461e385c8fd2db5407d711519b033b3553B5#code)) |
| BridgedSharesUnderAgreementFactory | 0x95D948B39cB087F243eb729FC16c47D4E61348Eb ([Optimism](https://optimistic.etherscan.io/address/0x95D948B39cB087F243eb729FC16c47D4E61348Eb#code), [Polygon](https://polygonscan.com/address/0x95D948B39cB087F243eb729FC16c47D4E61348Eb#code), [Base](https://basescan.org/address/0x95D948B39cB087F243eb729FC16c47D4E61348Eb#code)) |
| BurnMintTokenPoolFactory | 0x5A3A3896BeeE1080df1A83885293Ac70Cb223B0b ([Optimism](https://optimistic.etherscan.io/address/0x5A3A3896BeeE1080df1A83885293Ac70Cb223B0b#code), [Polygon](https://polygonscan.com/address/0x5A3A3896BeeE1080df1A83885293Ac70Cb223B0b#code), [Base](https://basescan.org/address/0x5A3A3896BeeE1080df1A83885293Ac70Cb223B0b#code)) |

A company is identified by its ticker and a deployment id, which is 0 for the first deployment. The ticker is the symbol of the base token; the id only enters the salts. A misconfigured deployment is redone under the same ticker with the next id, and every later call for that company (`addDirectInvestment`, `addSecondaryMarket`, `deployBridgedToken`, the predictions) names the same ticker and id on every chain, so the addresses stay aligned. A transaction that reverts deploys nothing and uses no id.

## Bytecode stores

The factory holds no bytecode. Each contract it deploys has a store ([BytecodeStore](../contracts/factories/lib/BytecodeStore.sol)) that returns the creation code and the `VERSION` of that contract: `SharesFactory`, `SharesUnderAgreementFactory`, `BridgedSharesUnderAgreementFactory`, `DirectInvestmentFactory`, `SecondaryMarketFactory`, and for Chainlink's pools `LockReleaseTokenPoolFactory` and `BurnMintTokenPoolFactory`, which return the creation code of the pinned `@chainlink/contracts-ccip` package (no source is copied). Splitting them keeps every contract under the 24 KB code-size limit. The owner sets the stores per chain, and `versions()` reports what a deployment would produce.

## Deploying a company

`deployCompany`, `deployCompanyWithDirectInvestment` and `deployCompanyWithDirectInvestmentAndSecondaryMarket` run on the home chain only. In one transaction the factory deploys the base token and the wrapper owned by itself, the lockbox and the lock-release pool for the wrapper, applies the allowlist regime, registers itself as the wrapper's CCIP administrator, maps the pool in Chainlink's token admin registry and offers the administrator role to the Chainlink administrator, deploys the optional contracts owned by the issuer, and transfers both tokens to the issuer's multisig given as `owner`. A zero owner is refused.

The pool and the lockbox are offered to the issuer with Chainlink's two-step ownership: the issuer's multisig calls `acceptOwnership()` on each, two plain proposals without parameters. Until then nobody can change the bridge configuration. No remote chain is configured at deployment; the pool owner adds one with `applyChainUpdates` when a chain is enabled. The CCIP administrator role, which only decides which pool belongs to the token, is offered to the Chainlink administrator set in the factory (`chainlink.administrator`), an address of Aktionariat that is not the factory's owner. Chainlink's transfer is two-step and does not expire: the administrator accepts the role for a token with `acceptAdminRole` on the day a pool has to be replaced, for example when Chainlink's pool contracts are upgraded, and then calls `setPool` on the registry itself. Until then the factory is the registered administrator and has no function to use the role. Without an administrator set, the factory deploys nothing.

A DirectInvestment is not deployed while the factory's `currency` or `paymentHub` is unset, a market not while `currency` is unset; the market's router may be left unset.

With `restricted` set, transfer restrictions are switched on for both tokens, the wrapper is typed Admin on the base and the market, DirectInvestment, pool and lockbox are typed Allowed on the wrapper (see [allowlist.md](allowlist.md), Intermediaries). Without it nothing is typed.

`addDirectInvestment(ticker, deploymentId, params)` and `addSecondaryMarket(ticker, deploymentId)` add to a company deployed without them, or deploy the next version once the store is updated; the new contract is owned by whoever owns the wrapper at that time. A company has one `DirectInvestment` and one market per version. The factory no longer owns the wrapper, so under a restricted regime the issuer types the new contract Allowed afterwards.

The `DirectInvestment` and the market are built with the factory's `currency`, `paymentHub` and `router` settings.

## Enabling another chain

`deployBridgedToken(params)` runs on every chain but the home chain. In its parameters `ticker` and `deploymentId` identify the company as on the home chain, `symbol` and `name` are those of the bridged token itself, the wrapper's current ones (a bridged chain has no base token to derive them from), and `expected` is the home-chain wrapper's address: the factory cannot see the home chain, so a ticker or id that does not lead to that address is refused. It deploys a [BridgedSharesUnderAgreement](../contracts/shares/sha/BridgedSharesUnderAgreement.sol) on the home-chain wrapper's address, together with its burn-mint pool pointed at `home` (the home chain's selector and pool address). The token is minted and burned by its pool only; the owner cannot mint, and burns a lost address only through the time-locked recovery. Under a restricted regime the pool is typed Allowed on it, because holders send to the pool to bridge out. The pool is offered to the issuer as on the home chain.

Nothing is deployed on another chain unless the backend calls this function, which the issuer portal does when the issuer enables the chain. To open the bridge the issuer then adds the new chain to the home pool with `applyChainUpdates` (one proposal on the home chain) and accepts the new pool's ownership (one proposal on the new chain).

What the bridge means for holders and the issuer is covered in [multichain.md](multichain.md).

## Gas

Measured on a mainnet fork: company 10.9M, of which about 5M are Chainlink's pool and lockbox; with DirectInvestment 11.9M, with DirectInvestment and market 14.2M, restricted adds about 0.1M; `addSecondaryMarket` 2.3M, `addDirectInvestment` 1.0M. Deploying Shares and the wrapper by hand costs 6.2M against 5.8M through the factory, because the bytecode is not sent as calldata.
