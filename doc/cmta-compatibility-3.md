# CMTAT Equivalency Assessment Criteria

## Table of Contents

- [Document Version](#document-version)
- [Metadata](#metadata)
- [How to Use This Document](#how-to-use-this-document)
- [General Note](#general-note)
- [Warning](#warning)
- [Summary](#summary)
  - [Scope of the count](#scope-of-the-count)
  - [Answer values](#answer-values)
  - [Compliance table](#compliance-table)
- [CMTAT Function Equivalency Table](#cmtat-function-equivalency-table)
  - [Token Attributes](#token-attributes)
    - [Token module](#token-module)
  - [Pause module (mandatory)](#pause-module-mandatory)
    - [Enforcement](#enforcement)
    - [Transfer restriction (optional)](#transfer-restriction-optional)
    - [Access Control](#access-control)
    - [Snapshot (optional)](#snapshot-optional)
    - [Dividend (optional)](#dividend-optional)
    - [Credit Events (optional)](#credit-events-optional)
  - [Debt (optional)](#debt-optional)
- [Guideline for New Blockchain Implementations](#guideline-for-new-blockchain-implementations)
  - [Freeze](#freeze)
  - [Restriction (optional)](#restriction-optional)
  - [Version](#version)
  - [CMTAT Extended](#cmtat-extended)
  - [Forced Burn and Forced Transfer](#forced-burn-and-forced-transfer)
  - [Implementation Details](#implementation-details)
  - [Self-Burn](#self-burn)
  - [Cross-Chain Bridge Support](#cross-chain-bridge-support)
  - [Privacy and Confidentiality](#privacy-and-confidentiality)
- [Supplementary features](#supplementary-features)
- [Conclusion](#conclusion)
- [Reference](#reference)

## Document Version

Two distinct versions MUST be distinguished: the version of **this template**, as published by CMTA, and the version of the **filled assessment** produced for the implementation being approved.

| Version | Value |
|---|---|
| Template version — this document, as published by CMTA; pre-filled, MUST NOT be modified by the author of an assessment | `v0.3.0` |
| Assessment version — the filled document, set by its author | `v0.1.1` |

> Every assessment MUST fill this table, so that it records both the template it originates from and its own version. Only the second row is for the author to complete: the template version above is pre-filled and MUST be carried over unchanged, since an assessment is produced by filling a copy of this document and the value above **is** the version it was filled from.
>
> An assessment written as a separate report, which reproduces the criteria instead of filling this file, MUST reproduce this table with it.
>
>  The two numbers are independent: a filled assessment MAY be revised — for example after a new release of the implementation being approved — without any change to the template, and a new template version MAY be published without the existing assessments being refilled.
>
> Note:
>
> - versions with the `rc` suffix are draft versions.
> - version before `1.0` are also draft versions
> - both notes above apply to the template version and to the assessment version.
> - the template version MUST always be recorded next to the assessment version: criteria IDs are sequential over the whole document and MAY be renumbered from one template version to the next, so an answer given against an earlier template cannot be read against a later one without checking the [changelog](CHANGELOG.md).

## Metadata

This section identifies the implementation being assessed. It MUST be completed before the [CMTAT Function Equivalency Table](#cmtat-function-equivalency-table), together with the assessment version in [Document Version](#document-version).

| Field | Value |
|---|---|
| Implementation name | Aktionariat share tokens: `Shares`, `SharesUnderAgreement` and `BridgedSharesUnderAgreement` |
| Target blockchain or distributed ledger | Ethereum mainnet (home chain); bridged representation on other EVM chains through Chainlink CCIP |
| Implementation language | Solidity `0.8.39` |
| Implementation version | `6` (`VERSION = 6` on all three tokens) |
| Source repository and commit | https://github.com/aktionariat/contracts, commit to be set |
| Assessment date | 2026-12-17 |
| Assessed by | Aktionariat AG (self-assessment) |

The *Implementation version* is the version of the token implementation itself, as returned by criterion 6 when that criterion is supported. It is neither the assessment version nor the template version.

## How to Use This Document

- Fill the document in this order: **CMTAT Function Equivalency Table** first, then **Summary**, then **Conclusion**.
- Before starting, fill **[Metadata](#metadata)** — what is being assessed — and the assessment version in **[Document Version](#document-version)**, next to the template version the assessment is filled from.
- Use the **CMTAT Function Equivalency Table** as the fillable assessment checklist. Each criterion MUST be answered with `y`, `partial`, or `n` in the *Present in implementation being approved* column (see [Answer values](#answer-values)).
- Use the **Summary** to give the aggregated compliance result of the implementation being approved with the CMTAT standard.
- Use the **Conclusion** to describe, in broad terms, how the implementation being approved works and where it differs from CMTAT.
- Use **Guideline for New Blockchain Implementations** as reference guidance when designing or mapping non-Solidity implementations.

## General Note

- The listed functionalities are the **minimal set** required for each module.
- The key words "MUST", "MUST NOT", "REQUIRED", "SHOULD", and "MAY" in this document are to be interpreted as described in [RFC 2119](https://www.rfc-editor.org/info/rfc2119) and [RFC 8174](https://www.rfc-editor.org/info/rfc8174).

## Warning

An implementation MAY satisfy the CMTAT standard while still failing to meet the criteria required for tokenized shares under Swiss law at the underlying-ledger level. In particular, compliance with CMTAT does not, by itself, demonstrate that decentralization-related legal criteria are satisfied.

## Summary

> This section MUST be completed **after** the [CMTAT Function Equivalency Table](#cmtat-function-equivalency-table). It summarizes the compliance of the implementation being approved with the CMTAT standard.

### Scope of the count

The equivalency table contains **61 numbered criteria**:

| Category | Count | IDs |
|---|---:|---|
| Mandatory | 19 | 1–3, 7–11, 14–21, 29–31 |
| Optional | 42 | 4–6, 12–13, 22–28, 32–61 |

Each criterion MUST be counted exactly once. The non-numbered tables ([CMTAT Extended](#cmtat-extended), [Implementation Details](#implementation-details), [Cross-Chain Bridge Support](#cross-chain-bridge-support), [Restriction](#restriction-optional), [Privacy and Confidentiality](#privacy-and-confidentiality)) are **not** part of this count; they SHOULD be commented in the [Conclusion](#conclusion) instead.

### Answer values

Each criterion MUST be answered with exactly one of the following values in the *Present in implementation being approved* column:

| Value | Meaning |
|---|---|
| `y` | **Present** — an equivalent feature exists and covers the requirement, even if the name, the signature, or the chain-level mechanism differs from CMTAT Solidity. |
| `partial` | **Partial** — an equivalent feature exists but covers only a part of the requirement, or covers it with a restriction, a different access control model, or different semantics. |
| `n` | **Absent** — no equivalent feature is available in the implementation being approved. |

### Compliance table

| Answer         | Mandatory (19) | Optional (42) |
| -------------- | -------------: | ------------: |
| Present (`y`)  |             14 |             5 |
| Partial        |              5 |             2 |
| Absent (`n`)   |              0 |            35 |

Each column MUST sum to its total: 19 for mandatory criteria, 42 for optional criteria.

An implementation SHOULD be considered equivalent to CMTAT only if **no mandatory criterion is answered `n`**. Any mandatory criterion answered `partial` MUST be justified in the note below.

#### Note

> This subsection MUST explain the figures given in the compliance table, and in particular:
>
> - **every `partial` answer**: which part of the requirement is covered, which part is not, and why (chain-level limitation, legal or business choice, different access control model, feature planned for a later version);
> - **every mandatory `n` answer**: why the requirement cannot be met, and what compensating measure (if any) exists;
> - **optional modules left out by design**: when a whole optional module (for example Dividend, Debt, or Snapshot) is answered `n`, it SHOULD be stated once here rather than criterion by criterion.
>
> Example of an entry:
>
> > *Criterion 17 (Deactivate contract) — Partial: the implementation permanently blocks all transfers and mints, but the account itself cannot be deleted from the ledger, since the chain runtime does not allow it. The deactivated state is irreversible and publicly readable.*

<details><summary>Example of a filled compliance table</summary>

| Answer         | Mandatory (19) | Optional (42) |
| -------------- | -------------: | ------------: |
| Present (`y`)  |             16 |             7 |
| Partial        |              3 |             4 |
| Absent (`n`)   |              0 |            31 |

</details>

Mandatory criteria answered `partial`:

- *Criterion 11 (Cancel tokens)*: the issuer can cancel tokens on any address, but only through `Recoverable.burn`, which takes effect after a 184-day delay during which the holder can object. Immediate cancellation is limited to tokens the issuer holds itself and to tokens a holder hands in with `Shares.burn`. This is a legal choice: the holder is the owner of the security, so the issuer cannot destroy it without notice.
- *Criterion 17 (Deactivate contract)*: there is no single deactivation call. The issuer pauses the token and then gives up ownership; from then on its tokens can no longer be transferred, minted or burned, and nobody can unpause. The state is irreversible and publicly readable through `deactivated()` (criterion 18). Two steps were chosen so that one mistaken transaction cannot destroy a token.
- *Criteria 29 to 31 (Access control)*: a single-owner model replaces role-based access control. One role, the owner, holds every administrative right; `transferOwnership` grants and revokes it and the public `owner` getter shows who holds it. Authority is distributed inside the owner, typically a multi-signature wallet, not between on-chain roles.

Optional criteria answered `partial`:

- *Criterion 22 (Enforce a transfer)*: no discretionary forced transfer. The time-locked recovery (184 days, holder can object) and, under a shareholder agreement, the drag-along (20-day window in which the issuer, or a holder above a threshold the issuer sets, can cancel) are the only ways tokens move without the holder's signature.
- *Criterion 50 (Unique identifier / hash)*: `Shares` carries a `tokenId`; the terms are a URL without an on-chain document hash.

Optional modules left out by design, answered `n` throughout: partial freeze with its two balance readings (23 to 25), conditional transfer (26, 27), Snapshot (32 to 37), Dividend (38 to 43), Credit Events (44 to 47) and Debt (48, 49, 51 to 61). The tokens represent equity, distributions are handled by the issuer outside the token, and the shareholder register is derived from the chain by the issuer. Criterion 12 (`burnFrom`) is absent as well.

No mandatory criterion is answered `n`.

## CMTAT Function Equivalency Table

### Token Attributes

#### Mandatory
| ID | Requirement | CMTAT Solidity corresponding feature | Access Control (CMTAT Solidity) | Notes | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 1 | Name attribute | ERC20 `name` | Public (`view`) |  | y | Read: public (`view`); write: `setName(symbol, name)` (onlyOwner) | `string public name` in `ERC20Named`, set in constructor, mutable via `setName(symbol, name)` (onlyOwner). |
| 2 | Reference to legally required documentation | `terms` | Public (`view`) |  | y | Read: public (`view`); write: `setTerms` (onlyOwner) | `string public terms` set in constructor, updatable via `setTerms` (onlyOwner), `ChangeTerms` event on update. The linked URL fulfills the article 973d para 2 clause 3 requirement. Present in both `Shares` and `SharesUnderAgreement` (in the latter the URL points to the shareholder agreement). |
| 3 | Decimals (no fractions by default) | ERC20 `decimals` | Public (`view`) | - Decimals MUST be set to zero unless governing law permits fractions.<br />- The value MUST be readable, since a holder cannot interpret a balance without it.<br />- CMTAT Solidity allows configurable decimals at deployment | y | Public (`view`), set at deployment | Both `Shares` and `SharesUnderAgreement` hardcode `decimals` to `0` in their constructors, satisfying the no-fractions requirement for Swiss shares; the wrapper mints 1:1 against the base token. The value is readable through the public `decimals()` getter; `BridgedSharesUnderAgreement` is fixed at `0` as well. |

For CMTAT reference implementations, decimals SHOULD be configurable rather than defaulting to zero, to support use cases beyond tokenized shares in Switzerland.

##### Note

> This subsection can be used to detail how mandatory token attributes are implemented and to document specific legal, business, or chain-specific cases.

#### Optional
| ID | Requirement | CMTAT Solidity corresponding feature | Access Control (CMTAT Solidity) | Notes | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 4 | Ticker symbol attribute | ERC20 `symbol` | Public (`view`) | Optional in the CMTA framework, which lists the attribute as "Ticker symbol (optional)". | y | Read: public (`view`); write: `setName(symbol, name)` (onlyOwner) | `string public symbol` in `ERC20Named`, set in constructor, mutable via `setName(symbol, name)` (onlyOwner). |
| 5 | Token ID attribute | `tokenId` | Public (`view`) | Optional parameter. | y | Read: public (`view`); write: `setTokenId` (onlyOwner) | `string public tokenId` in `Shares` (for example an ISIN), empty at deployment and set with `setTokenId` (onlyOwner), which emits `ChangeTokenId`. `SharesUnderAgreement` has no token id of its own and points to its base token through `base()`; `BridgedSharesUnderAgreement` has none. |
| 6 | Version attribute | `version()` (`IERC3643Version`, implemented by `VersionModule`) | Public (`view`) | Returns the version of the token implementation, for example `"3.2.0"`. In CMTAT Solidity the value is a constant of the contract code: it changes only through a new deployment or an upgrade, and it is not settable at runtime. | y | Public (`view`) | `uint8 public constant VERSION = 6` on `Shares`, `SharesUnderAgreement` and `BridgedSharesUnderAgreement`. A compile-time constant of the contract code, an integer rather than a semantic-version string. See the [Version](#version) note. |

An official CMTAT implementation SHOULD provide a ticker symbol (criterion 4): every CMTA reference implementation carries one, and a symbol SHOULD be set wherever the token is intended to be held in a wallet or admitted to trading.

For CMTAT reference implementations, `tokenId` and `version` SHOULD both be included.

##### Note

> This subsection can be used to detail optional token attributes implemented by the target system and to explain specific cases where an optional field is omitted or represented differently.


#### Token module

##### Mandatory

| ID | Requirement | CMTAT Solidity corresponding feature | Access Control (CMTAT Solidity) | Notes | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 7 | Know total supply | ERC20 `totalSupply` | Public (`view`) |  | y | Public (`view`) | `totalSupply()` from `ERC20Flaggable`. |
| 8 | Know balance | ERC20 `balanceOf` | Public (`view`) |  | y | Public (`view`) | `balanceOf(address)` from `ERC20Flaggable`. The lower 224 bits of the balance slot hold the balance (upper 32 bits are reserved for per-account flags); the getter masks these out. |
| 9 | Transfer tokens | ERC20 `transfer` | Token holder (`msg.sender`) |  | y | Token holder (`msg.sender`); `transferFrom` requires allowance | `transfer(recipient, amount)` and `transferFrom(sender, recipient, amount)` from `ERC20Flaggable`. Also exposes ERC-677 `transferAndCall(recipient, amount, data)`. Allowance values `>= 2**255` are treated as infinite (never decremented on `transferFrom`). |
| 10 | Create tokens | `mint` / `batchMint` | Role-restricted (issuer/minter authorized) |  | y | onlyOwner (issuer) | `Shares`: `mint(target, amount)` and `batchMint(target[], amount[])`, both onlyOwner, plus `mintAndWrap` / `batchMintAndWrap` for combined mint + wrap into a `SharesUnderAgreement` wrapper in one transaction. `SharesUnderAgreement` does not mint out of nothing: new wrapped tokens are created by `wrap` / `mintFromBase`, which escrow base tokens 1:1 (the latter callable only by the base token, used by `mintAndWrap`). |
| 11 | Cancel tokens | `burn` / `batchBurn` / `burnFrom` | Role-restricted (issuer/burner authorized) | Implementations SHOULD use a dedicated issuer/authorized burn path for forced cancellation scenarios. | partial | Issuer burn: onlyOwner (time-locked); holder self-burn: token holder | Issuer-driven burns use `Recoverable.burn(lostAddress)` / `Recoverable.burn(lostAddress, balance)` (onlyOwner), subject to a 184-day time-lock that gives the rightful owner the opportunity to refuse the burning of their tokens (analogous to Swiss CO art. 983). A holder can also self-initiate `Shares.burn(uint256)`, which transfers the tokens to the owner and burns them from there; a frozen holder cannot. There is no `batchBurn`; bulk reissuance uses the explicit migration process (successor token in `Shares`, `Modification` cancellation in `SharesUnderAgreement`, which burns the escrowed base via `proposeCancellation` / `executeMigration`). |
#### Optional

| ID   | Requirement | CMTAT Solidity corresponding feature            | Access Control (CMTAT Solidity) | Notes                                                        | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 12   | User-approved cancellation | `burnFrom(address account, uint256 value)` | Role-restricted (`BURNER_FROM_ROLE`) **and** an ERC-20 allowance granted by the token holder | The token holder authorizes the cancellation with an `approve`, and the issuer, or an address it has authorized such as a bridge, performs it. It lets the issuer distinguish a cancellation made to manage supply from one made to carry out a court order. Cancellation by the issuer alone is criterion 11; cancellation by the holder alone is not offered by default — see [Self-Burn](#self-burn). | n | — | No allowance-based `burnFrom`. A holder cancels alone with `Shares.burn(uint256)` (see [Self-Burn](#self-burn)); the issuer cancels through the time-locked `Recoverable.burn` (criterion 11). |
| 13   | Approve     | ERC20 `approve(address spender, uint256 value)` | Token holder                    | Grants a delegate permission to transfer a specific amount of tokens from the token account. This is optional, but implementations SHOULD include it since secondary market capability may depend on delegated approval to automate trading and settlement for regulated entities. Issuers SHOULD consult relevant trading and settlement venues if listing is contemplated. | y | Token holder | `approve(spender, value)` and `allowance(owner, spender)` from `ERC20Flaggable`. Allowance values `>= 2**255` (`INFINITE_ALLOWANCE`) are treated as infinite and never decremented on `transferFrom` (see `doc/infiniteallowance.md`). `mintAndWrap` uses the internal `_approve` to grant the wrapper the allowance it needs. There is no on-chain `permit` (EIP-2612) in v5/v6. |

##### Note

> This subsection can be used to detail how each mandatory function is implemented, including role model, execution flow, and specific chain-level behavior.

### Pause module (mandatory)

| ID   | Requirement         | CMTAT Solidity corresponding feature | Access Control (CMTAT Solidity)           | Notes                                                        | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 14   | Pause tokens        | `pause`                              | Role-restricted (pauser/admin authorized) | Pause must prevent all transfers until `unpause` is called.  | y | onlyOwner | `pause()` (in `ERC20Allowlistable`, inherited by both contracts) sets a global flag (`GLOBAL_FLAG_INDEX_PAUSED = 100`). `_beforeTokenTransfer` reverts every transfer — including mints, burns, recoveries, and migrations — with `TransfersPaused` while the flag is set. Emits `Paused`. |
| 15   | Unpause tokens      | `unpause`                            | Role-restricted (pauser/admin authorized) |                                                              | y | onlyOwner | `unpause()` (onlyOwner) clears the global pause flag and emits `Unpaused`. Reversible. |
| 16   | Know pause status   | `paused()`                           | Public (`view`)                           | Any person MUST be able to determine whether the token is paused; a pause that cannot be read leaves a holder unable to tell why a transfer was refused. | y | Public (`view`) | `paused()` in `ERC20Allowlistable`, inherited by `Shares`, `SharesUnderAgreement` and `BridgedSharesUnderAgreement`. Returns the global pause flag; `Paused` and `Unpaused` events mark every change. |
| 17   | Deactivate contract | `deactivateContract`                 | Role-restricted (admin authorized)        | Must permanently disable the token (except in upgradeability patterns where deactivation behavior is explicitly defined). | partial | onlyOwner, in two steps | No single `deactivateContract` call. The issuer deactivates in two transactions: `pause()`, then `transferOwnership(address(0))`. `unpause` is `onlyOwner`, so without an owner the pause can never be lifted: no token can be transferred, minted or burned again. The two steps are deliberate, so that one mistaken call cannot destroy a token. Giving up ownership without pausing first does not deactivate. Replacing a token, as opposed to ending it, goes through the time-locked migration: a successor token in `Shares` (`setSuccessor` / `migrate`) and the `Modification` module in `SharesUnderAgreement`. |
| 18   | Know deactivate status | `deactivated()`                   | Public (`view`)                           | Any person MUST be able to determine whether the token has been deactivated. In CMTAT Solidity the function is declared by the draft `IERC8343` interface. | y | Public (`view`) | `deactivated()` in `ERC20Allowlistable`, inherited by all three tokens: true when the token is paused and `owner` is the zero address. Derived from existing state, there is no separate flag. |

##### Note

> This subsection can be used to detail how each mandatory function is implemented, including role model, execution flow, and specific chain-level behavior.

Pause is total: `_beforeTokenTransfer` in `ERC20Allowlistable` reverts every movement with `TransfersPaused` while the flag is set, including mints, burns, recoveries, migrations and the bridge mint and burn of `BridgedSharesUnderAgreement`. `paused()` reports the flag.

Deactivation is the combination of a pause and the renouncement of ownership, see criterion 17. `deactivated()` returns `paused() && owner == address(0)`. The order matters: an issuer that gives up ownership without pausing first leaves a token that keeps transferring, reports `deactivated() == false` and can no longer be paused.

On other chains each `BridgedSharesUnderAgreement` is paused and deactivated on its own; the state is not synchronised between chains.

#### Enforcement

#### Mandatory

| ID   | Requirement | CMTAT Solidity corresponding feature                         | Access Control (CMTAT Solidity)               | Notes                                                        | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 19   | Freeze      | `freeze` or `setAddressFrozen(true)` *(inferred from extracted PDF text)* | Role-restricted (compliance/admin authorized) | Must block transfers to and from a given address. Single-function implementations are acceptable if they set a frozen status. | y | onlyOwner | Dedicated `ERC20Allowlistable.freeze(account)` (onlyOwner), which sets the account to `TYPE_RESTRICTED`. A `RESTRICTED` address cannot receive any tokens and can only send to the contract owner. Stored as a per-account flag in the upper 32 bits of the balance slot. The general-purpose `setType(account, TYPE_RESTRICTED)` (with a batch/array overload) achieves the same effect. The single exception, sending to the owner, hands the tokens back to the issuer, the party that controls the freeze; see the [Freeze](#freeze) note. |
| 20   | Unfreeze    | `unfreeze` or `setAddressFrozen(false)` *(inferred from extracted PDF text)* | Role-restricted (compliance/admin authorized) | Single-function implementations are acceptable if they clear a frozen status. | y | onlyOwner | Dedicated `ERC20Allowlistable.unfreeze(account)` (onlyOwner), which restores the account to `defaultType()` — `TYPE_ALLOWED` when the allowlist is applicable (so the address can keep transacting within the allowlist), or `TYPE_FREE` when it is not. The general-purpose `setType` can also be used to clear the restricted flag. |
| 21   | Know frozen status | `isFrozen(address account)` | Public (`view`) | Any person MUST be able to determine whether a given address is frozen. On a ledger providing confidentiality the reading MAY be restricted to the issuer, the holder concerned and the third parties the issuer authorizes — see [Privacy and Confidentiality](#privacy-and-confidentiality). | y | Public (`view`) | `isFrozen(account)` in `ERC20Allowlistable`, an alias of `isRestricted(account)`. Freeze state is public. |


#### Optional

| ID   | Requirement        | CMTAT Solidity corresponding feature                         | Access Control (CMTAT Solidity)                  | Notes                                                        | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 22   | Enforce a transfer | `forcedTransfer(address from, address to, uint256 value)`    | Role-restricted (operator/compliance authorized) | Enforcement transfer is performed via `forcedTransfer`.      | partial | Time-locked, not issuer-discretionary | `Shares` has no arbitrary issuer-discretionary forced transfer. Two time-locked, governance-bounded mechanisms come close: (1) `Recoverable.recover(lostAddress)` moves a lost address's full balance to a new recipient after a 184-day delay during which the holder can veto via `cancelRecovery`; (2) in `SharesUnderAgreement`, the `DragAlong` module force-sells minority holders' wrapped shares to a buyer after a 20-day veto window (`offerAcquisition` / `acceptOffer`), with sellers paid in the offered currency. During the window the issuer, the buyer, and any holder above a threshold the issuer sets can cancel the offer. These reflect the registration / shareholder agreement rather than a unilateral compliance override. |
| 23   | Partial freeze     | `freezePartialTokens(address account, uint256 value)` / `unfreezePartialTokens(address account, uint256 value)` | Role-restricted (operator/compliance authorized) | Intended only to block a sold amount to avoid double-spend during settlement. | n | — | The allowlist freezes whole addresses (`TYPE_RESTRICTED`); there is no per-amount partial freeze. |
| 24   | Know active balance | `getActiveBalanceOf(address account)` | Public (`view`) | The balance the holder can still transfer, that is the total balance less the partially frozen amount. Only meaningful where partial freeze (criterion 23) is offered. | n | — | No partial freeze (criterion 23); the transferable balance of an address that is not frozen is its `balanceOf`. |
| 25   | Know frozen balance | `getFrozenTokens(address account)` | Public (`view`) | The partially frozen amount held on an address. Declared by the draft `IERC7943` interface in CMTAT Solidity. On a ledger providing confidentiality the reading MAY be restricted in the same way as the frozen status (criterion 21). | n | — | No partial freeze (criterion 23). |


##### Note

> This subsection can be used to detail how each mandatory function is implemented, including role model, execution flow, and specific chain-level behavior.

#### Transfer restriction (optional)

| ID   | Requirement                   | CMTAT Solidity corresponding feature                         | Access Control (CMTAT Solidity)                         | Notes                                                        | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 26   | Conditional transfer request  | `RuleConditionalTransferLight.detectTransferRestriction(from, to, value)` / `detectTransferRestrictionFrom(spender, from, to, value)` and `approvedCount(from, to, value)` | Public (`view`)                                         | Request is represented by a transfer restricted until approval count is non-zero. | n | — | No conditional transfer module; the contract is not intended for debt securities. |
| 27   | Conditional transfer approval | `RuleConditionalTransferLight.approveTransfer(from, to, value)` (or `approveAndTransferIfAllowed`) | Role-restricted (compliance/approver authorized)        | Approval is consumed on transfer via `transferred(...)`; cancellation via `cancelTransferApproval(...)`. | n | — | No conditional transfer module. |
| 28   | Assign to whitelist           | CMTAT Allowlist: `setAddressAllowlist(account, status)`, `batchSetAddressAllowlist(accounts, status)`, `isAllowlisted(account)`; Rules whitelist: `addAddress`, `removeAddress`, `addAddresses`, `removeAddresses`, `isAddressListed` | Role-restricted for setters; public (`view`) for checks | CMTAT Allowlist and Rules whitelist are alternative whitelist implementations. | y | Setters: onlyOwner; checks: public (`view`) | `ERC20Allowlistable.setType(account, TYPE_ALLOWED)` and the array overload `setType(addresses[], TYPE_ALLOWED)` (both onlyOwner). Membership is queried via `isAllowed(account)`, with `isAdmin` and `isRestricted` covering the other states. |

##### Note

> This subsection can be used to detail the different transfer restrictions available.


#### Access Control

| ID   | Requirement      | CMTAT Solidity corresponding feature                         | Access Control (CMTAT Solidity)                 | Notes                                                        | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 29   | Grant role       | `grantRole(bytes32 role, address account)` (OpenZeppelin AccessControl via CMTAT/Rules modules) | Role admin (`DEFAULT_ADMIN_ROLE` or role admin) | Used for roles such as `ALLOWLIST_ROLE`, `DEBT_ROLE`, `OPERATOR_ROLE`, `COMPLIANCE_MANAGER_ROLE`. | partial | onlyOwner | Single-owner model (`Ownable`) instead of role-based access control: one role, the owner, holds every administrative right, and it is granted with `transferOwnership(newOwner)`. There are no separate minter, pauser or compliance roles. |
| 30   | Revoke role      | `revokeRole(bytes32 role, address account)`                  | Role admin (`DEFAULT_ADMIN_ROLE` or role admin) | AccessControl role removal.                                  | partial | onlyOwner | The same call revokes: `transferOwnership` replaces the owner in a single step, and `transferOwnership(address(0))` removes the role for good. |
| 31   | Role attribution | `hasRole(bytes32 role, address account)` / `getRoleAdmin(bytes32 role)` | Public (`view`)                                 | In CMTAT `AccessControlModule`, `DEFAULT_ADMIN_ROLE` is treated as having all roles in `hasRole`. | partial | Public (`view`) `owner` getter | The public `owner` getter exposes the single privileged address; only `msg.sender == owner` is checked. There is no `hasRole`. |

##### Note

> This subsection can be used to detail the concrete authorization model (roles, admins, delegates, approvers) and implementation-specific exceptions. It MAY also be relevant to explain how access control works in the implementation being approved.

The implementation uses a single-owner authorization model (`Ownable`) instead of OpenZeppelin `AccessControl` role-based access. There is exactly one privileged principal, `owner`, exposed via the public `owner` getter and reassigned with `transferOwnership(newOwner)` (a single-step transfer, `onlyOwner`). All administrative entry points — `mint`/`batchMint`/`mintAndWrap`, `setType`/`setApplicable`/`freeze`/`unfreeze`, `pause`/`unpause`, `setTerms`/`setTokenId`/`setName`, `setSuccessor`, `announcement`, the issuer `burn`/recovery functions, and (in `SharesUnderAgreement`) `setTerms`, `setDragAlongVetoBips` and `setModificationVetoBips` — are gated by `onlyOwner`. Some governance actions are intentionally *not* owner-exclusive: in `SharesUnderAgreement`, anyone can make a drag-along offer and the buyer can withdraw it, a holder above `dragAlongVetoBips` of the wrapped supply can cancel it, a holder above `modificationVetoBips` can propose or cancel a migration or termination, and recoveries can be vetoed by the affected address itself. The `owner` is expected to be a contract operated under the registration agreement (typically an Aktionariat-managed multisig/recovery contract), not necessarily an EOA.

#### Snapshot (optional)
| ID | Requirement | CMTAT Solidity corresponding feature | Access Control (CMTAT Solidity) | Notes | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 32 | Schedule a snapshot | `scheduleSnapshot(uint256 time)` | Role-restricted (snapshot scheduler/admin authorized) | SnapshotEngine `ISnapshotScheduler`. | n | — | No snapshot module. |
| 33 | Reschedule a snapshot | `rescheduleSnapshot(uint256 oldTime, uint256 newTime)` | Role-restricted (snapshot scheduler/admin authorized) | `newTime` must stay between adjacent scheduled snapshots (not before previous / not after next). | n | — | No snapshot module. |
| 34 | Unschedule a snapshot | `unscheduleLastSnapshot(uint256 time)` / `unscheduleSnapshotNotOptimized(uint256 time)` | Role-restricted (snapshot scheduler/admin authorized) | `unscheduleLastSnapshot` is restricted to the latest scheduled snapshot; `unscheduleSnapshotNotOptimized` supports generic unscheduling. | n | — | No snapshot module. |
| 35 | Snapshot time | `getAllSnapshots()` / `getNextSnapshots()` | Public (`view`) | Returns created snapshot times and pending scheduled times. | n | — | No snapshot module. |
| 36 | Snapshot total supply | `snapshotTotalSupply(uint256 time)` | Public (`view`) | `ISnapshotState`. | n | — | No snapshot module. |
| 37 | Snapshot balance | `snapshotBalanceOf(uint256 time, address tokenHolder)` | Public (`view`) | `ISnapshotState` (see also `snapshotInfo`). | n | — | No snapshot module. |
##### Note

> This subsection can be used to detail snapshot scheduling and query behavior, including timing constraints and permission specifics.


#### Dividend (optional)

| ID | Requirement | CMTAT Solidity corresponding feature | Access Control (CMTAT Solidity) | Notes | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 38 | Distribution create parameters |  |  |  | n | — | No on-chain dividend / distribution module. Distributions are handled out-of-band by the issuer. |
| 39 | Distribution set eligibility |  |  |  | n | — | No dividend module. |
| 40 | Distribution set deposit |  |  |  | n | — | No dividend module. |
| 41 | Distribution claim deposit |  |  |  | n | — | No dividend module. |
| 42 | Distribution schedule |  |  |  | n | — | No dividend module. |
| 43 | Distribution unschedule |  |  |  | n | — | No dividend module. |
##### Note

> This subsection can be used to detail dividend/distribution workflow specifics and jurisdiction- or product-specific handling rules. No direct CMTAT Solidity equivalent is currently defined for these items; they are implementation-specific. However, a prototype is available on the CMTA GitHub organization: https://github.com/CMTA/IncomeVault

#### Credit Events (optional)
| ID | Requirement | CMTAT Solidity corresponding feature | Access Control (CMTAT Solidity) | Notes | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 44 | Flag as default | `setCreditEvents(CreditEvents)` -> `creditEvents().flagDefault` | Role-restricted (issuer/compliance/admin authorized) | Managed in `ICMTATCreditEvents.CreditEvents`. | n | — | No credit events module; the contract is intended for equity, not debt. |
| 45 | Remove default flag | `setCreditEvents(CreditEvents)` with `flagDefault = false` | Role-restricted (issuer/compliance/admin authorized) | Same function as ID 44 with a different value. | n | — | No credit events module. |
| 46 | Flag as redeemed | `setCreditEvents(CreditEvents)` -> `creditEvents().flagRedeemed` | Role-restricted (issuer/compliance/admin authorized) | Managed in `ICMTATCreditEvents.CreditEvents`. | n | — | No credit events module. |
| 47 | Set rating | `setCreditEvents(CreditEvents)` -> `creditEvents().rating` | Role-restricted (issuer/compliance/admin authorized) | Managed in `ICMTATCreditEvents.CreditEvents`. | n | — | No credit events module. |
##### Note

> This subsection can be used to detail how credit event states are updated, governed, and audited in the implementation being approved.


### Debt (optional)
| ID | Attribute | CMTAT Solidity corresponding feature | Access Control (CMTAT Solidity) | Notes | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|---|
| 48 | Guarantor identifier | `debt().debtIdentifier.guarantor` (set via `setDebt`) | Read: public (`view`); write: role-restricted (`setDebt`) | Debt module (`ICMTATDebt.DebtIdentifier`). | n | — | No debt module; equity instrument. |
| 49 | Debtholder representative identifier | `debt().debtIdentifier.debtHolder` (set via `setDebt`) | Read: public (`view`); write: role-restricted (`setDebt`) | Debt module (`ICMTATDebt.DebtIdentifier`). | n | — | No debt module. |
| 50 | Unique identifier / hash | `tokenId()` and `terms().doc.documentHash` | Public (`view`) | `tokenId` is optional (implementations MAY omit it); document hash is in `terms` metadata. | partial | Public (`view`) | `Shares` exposes a `tokenId` string (e.g. an ISIN), but `terms` stores a URL only — there is no on-chain document hash. `SharesUnderAgreement` has neither `tokenId` nor a document hash. |
| 51 | Issuance date | `debt().debtInstrument.issuanceDate` (set via `setDebt` / `setDebtInstrument`) | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`ICMTATDebt.DebtInstrument`). | n | — | No debt module. |
| 52 | Currency of payments | `debt().debtInstrument.currency` / `debt().debtInstrument.currencyContract` | Read: public (`view`); write: role-restricted (`setDebt*`) | Supports symbol-like string and token/asset contract address. | n | — | No debt module. |
| 53 | Par value | `debt().debtInstrument.parValue` | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`uint256`). | n | — | No debt module. |
| 54 | Minimum denomination | `debt().debtInstrument.minimumDenomination` | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`uint256`). | n | — | No debt module. |
| 55 | Maturity date | `debt().debtInstrument.maturityDate` | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`string`). | n | — | No debt module. |
| 56 | Interest rate | `debt().debtInstrument.interestRate` | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`uint256`). | n | — | No debt module. |
| 57 | Coupon payment frequency | `debt().debtInstrument.couponPaymentFrequency` | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`string`). | n | — | No debt module. |
| 58 | Interest schedule format: A) start date/end date/period; B) start date/end date/day of period; C) date 1/date 2/date 3 | `debt().debtInstrument.interestScheduleFormat` | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`string`). | n | — | No debt module. |
| 59 | Interest payment date: A) period; B) specific date | `debt().debtInstrument.interestPaymentDate` | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`string`). | n | — | No debt module. |
| 60 | Day count convention | `debt().debtInstrument.dayCountConvention` | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`string`). | n | — | No debt module. |
| 61 | Business day convention | `debt().debtInstrument.businessDayConvention` | Read: public (`view`); write: role-restricted (`setDebt*`) | Debt module (`string`). | n | — | No debt module. |
##### Note

> This subsection can be used to detail supplementary attributes and to explain specific representation or governance choices made by the implementation being approved.


## Guideline for New Blockchain Implementations

If you create a version for another blockchain, use this section to build a correspondence table between the CMTAT framework, the CMTAT Solidity version, and your implementation.

### Freeze

> To be compatible with [ERC-3643](https://eips.ethereum.org/EIPS/eip-3643), freeze in CMTAT Solidity is implemented with a single function: `setAddressFrozen(targetAddress, frozenStatus)`. For non-EVM blockchains, implementations MAY separate this into two distinct functions:

```solidity
freeze(address targetAddress)
unfreeze(address targetAddress)
```

##### Note

> This subsection can be used to detail the choice made by the implementation being approved.

This implementation follows the two-function style suggested above, providing a dedicated `freeze(address)` / `unfreeze(address)` pair (both `onlyOwner`) and the reading `isFrozen(address)`, for closer alignment with the CMTA standard's method signatures. These are thin wrappers over the underlying allowlist state machine: `freeze` sets the account to `TYPE_RESTRICTED`, `unfreeze` restores it to `defaultType()` (`TYPE_ALLOWED` when the allowlist is applicable, `TYPE_FREE` when it is not), and `isFrozen` returns `isRestricted`. The general-purpose `setType(account, typeNumber)` (with a batch/array overload) remains available for finer-grained state transitions.

A frozen address can neither receive tokens nor send them to anyone but the contract owner. Not even an Admin address can receive from it. The exception lets a frozen holder hand tokens back to the issuer and lets the issuer's time-locked recovery and burn reach a frozen address. The holder's own `burn` is refused for a frozen address.


### Restriction (optional)

> Transfer restrictions are criteria 26–28 and are optional. The table below is a **reference catalogue** of the restrictions the CMTAT Solidity stack can apply, taken from the [Rules](https://github.com/CMTA/Rules) repository; it is not part of the equivalency count. An implementation MAY offer any subset of these restrictions, none of them, or restrictions that have no CMTAT Solidity equivalent.

In CMTAT Solidity a restriction is a **rule**: a contract that answers whether a movement of value is allowed.

- A rule is plugged directly into the token, or several rules are composed behind a **RuleEngine**, which returns the first non-zero restriction code — so the order of the rules decides which code a rejection reports.
- Each rule exposes a **read path** — `detectTransferRestriction` / `canTransfer` and their `…From` variants — which MUST NOT revert and returns an [ERC-1404](https://eips.ethereum.org/EIPS/eip-1404) restriction code, `0` meaning no restriction.
- Each rule also exposes a **write path** — `transferred`, `created`, `destroyed` — called by the token once it has decided to move the value. It reverts to block the operation and MAY update the rule state.

Mint and burn use the same path with one party missing — a mint is a movement from the zero address, a burn a movement to the zero address — so a rule does not necessarily apply to them. The table states, for each restriction, what it checks on a transfer, on a mint, and on a burn.

| Restriction | CMTAT Solidity rule | On transfer | On mint | On burn | Notes | Present in implementation being approved (`y/partial/n`) | Implementation details |
|---|---|---|---|---|---|---|---|
| Whitelist | `RuleWhitelist` | Sender and receiver MUST be listed; the spender of a `transferFrom` optionally | Not checked | Not checked |  | partial | Built into the token (`ERC20Allowlistable`), switched on with `setApplicable(true)`. An Allowed address can send only to Allowed or Admin addresses, to the owner or to the zero address. A Free address is not bound by the list. The spender of a `transferFrom` is not checked. |
| Aggregated whitelists | `RuleWhitelistWrapper` | Sender and receiver MUST be listed in at least one of the aggregated lists | Not checked | Not checked | An empty wrapper rejects every transfer (fail-closed). | n | One list per token. |
| Receiver whitelist | `RuleReceiverWhitelist` | Receiver only | Receiver MUST be listed | Not checked | Reproduces ERC-3643 eligibility: screening only the receiver lets a de-listed holder still exit a position. | partial | The receiver is the party checked when the sender is Allowed, see Whitelist. With the allowlist applicable, a mint marks its recipient Allowed. |
| Spender whitelist | `RuleSpenderWhitelist` | Spender of a `transferFrom` MUST be listed; sender and receiver are not checked | Not checked | Not checked |  | n | The spender is not checked. |
| Blacklist | `RuleBlacklist` | Blocks a listed sender, receiver or spender | Blocks a listed minter | Blocks a listed burner |  | partial | The Restricted type (`freeze`) blocks an address as receiver, including on mint, and as sender, except towards the owner. The spender is not checked. |
| Sanctions list | `RuleSanctionsList` | Blocks a sanctioned sender, receiver or spender | Blocks a sanctioned minter | Blocks a sanctioned burner | Reads an external sanctions oracle. An unset oracle allows everything (fail-open). | n | No oracle. |
| Whitelist and frozen list (ERC-2980) | `RuleERC2980` | Receiver MUST be whitelisted; sender, receiver and spender MUST NOT be frozen | Blocks a frozen minter | Blocks a frozen burner |  | partial | Functionally close: allowlist and frozen (Restricted) addresses live in the same token, without the ERC-2980 interface. |
| Identity registry | `RuleIdentityRegistry` | Receiver MUST be verified; sender and spender are opt-in checks | Not checked | Not checked | Calls `isVerified` on an ERC-3643 identity registry. An unset registry allows everything (fail-open). | n | No identity registry. |
| Maximum total supply | `RuleMaxTotalSupply`, `RuleMaxTotalSupplyERC3643` | Not checked | Rejects a mint that would take the total supply over the cap | Not checked | The `…ERC3643` variant exists because an ERC-3643 token calls compliance after moving the value. | n | No supply cap in the token. |
| Reserve-backed supply cap | `RuleChainlinkPoR`, `RuleChainlinkPoRERC3643` | Not checked | Rejects a mint that would take the total supply over the reserves reported by a proof-of-reserve feed | Not checked | A missing, broken or stale feed rejects every mint (fail-closed). | n | No proof-of-reserve feed. |
| Maximum balance per address | `RuleMaxBalance` | Receiver's balance after the transfer MUST stay under the cap | Receiver's balance after the mint MUST stay under the cap | Not checked | The cap counts tokens per address, so splitting a position across wallets defeats it unless one address per investor is enforced. | n | No balance cap. |
| Conditional transfer | `RuleConditionalTransferLight`, `RuleConditionalTransferLightMultiToken` | The exact transfer MUST have been approved beforehand; the approval is consumed | Not checked | Not checked | Criteria 20–21. | n | Criteria 26 and 27. |
| Per-minter quota | `RuleMintAllowance` | Not checked | Debits the minter's quota and rejects the mint once it is exhausted | Not checked | Needs the token to forward the spender on mint (CMTAT `v3.3` or later). | n | A single minter, the owner. |

##### Note

> This subsection can be used to detail which restrictions the implementation being approved applies, where the logic lives (in the token, in an external module, or in the chain runtime), in which order the restrictions are evaluated, and what a rejected operation returns to the caller — a revert, an error code, or a status returned by a read-only entry point.
>
> Restrictions that have no CMTAT Solidity equivalent SHOULD be listed here as well, together with the behaviour of each restriction when its external data source (oracle, registry, list) is unset or unavailable: rejecting every operation (fail-closed) and allowing every operation (fail-open) are both defensible, but the choice MUST be explicit.

All restrictions live inside the token, in `_beforeTokenTransfer` of `ERC20Allowlistable`, which every transfer, mint and burn passes. They are evaluated in this order: the global pause, a frozen receiver, a frozen sender (allowed only towards the owner), then the allowlist rule for an Allowed sender. A rejected operation reverts with a custom error: `TransfersPaused`, `Allowlist_ReceiverIsForbidden`, `Allowlist_SenderIsForbidden` or `Allowlist_ReceiverNotAllowlisted`. There is no non-reverting read path such as `detectTransferRestriction`.

The owner and the zero address are sinks: any address that is not frozen can send to them whatever its type, which keeps burning, unwrapping and migration working under every allowlist configuration. No restriction depends on an external data source, so there is no fail-open or fail-closed case. The model is described in `doc/allowlist.md`.


### Version

> CMTAT Solidity exposes the version of the implementation through the ERC-3643 function `version()`, provided by the `VersionModule`. The returned value is a compile-time constant (for example `"3.2.0"`) following [semantic versioning](https://semver.org/). It identifies the version of the token implementation; it is neither the version of the issued security nor the version of this assessment document.
>
> Versioning is an optional feature (criterion 6). Implementations on other blockchains MAY expose it differently:
>
> - as a constant returned by a read-only entry point, as in CMTAT Solidity;
> - through the chain-native contract or package metadata, when the target chain already versions the deployed code;
> - as a state variable restricted to an administrator role. In that case, the implementation MUST ensure that the value cannot be desynchronized from the deployed code, typically by writing it only in the initialization or upgrade path.
>
> For an upgradeable implementation, the version SHOULD be updated by the upgrade itself, so that an off-chain observer can always determine which code is live.

##### Note

> This subsection can be used to detail the choice made by the implementation being approved.

The version is a constant returned by a read-only entry point, `VERSION()`, as an integer. It changes only with a new deployment, since the contracts are not upgradeable. `SharesUnderAgreement` skips numbers where needed so that base token and wrapper of one generation carry the same version.


### CMTAT Extended

In the table below, the CMTAT framework extended features are mapped to Solidity features.

| CMTAT Functionalities | CMTAT Solidity corresponding features | CMTAT Allowlist | CMTAT Light | CMTAT Debt | CMTAT Standard | Present in implementation being approved (`y/partial/n`) | Implementation details |
|---|---|---|---|---|---|---|---|
| On-chain snapshot | `snapshotModule` and `snapshotEngine` | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | n | No snapshot module. |
| Forced transfer | `forcedTransfer` | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | partial | No issuer-discretionary forced transfer. Time-locked equivalents: `Recoverable.recover` (184-day delay, holder can veto) and, in `SharesUnderAgreement`, the `DragAlong` drag-along (20-day veto window). See criterion 22. |
| Forced burn | `forcedBurn` | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | partial | No standalone `forcedBurn`. Issuer burns via the time-locked `Recoverable.burn(lostAddress[, balance])` (onlyOwner, 184-day delay). See criterion 11. |
| Freeze partial token | `freezePartialTokens` / `unfreezePartialTokens` | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | n | Whole-address freeze only (`TYPE_RESTRICTED`); no per-amount partial freeze. |
| Integrated whitelisting/allowlisting | CMTAT Allowlist | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | y | Integrated `ERC20Allowlistable` (Free / Allowed / Restricted / Admin states), toggled by `setApplicable`. See criterion 28. |
| External whitelisting/allowlisting | CMTAT with rule whitelist | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | n | No external/pluggable rule whitelist; allowlisting is built in. |
| RuleEngine / transfer hook | CMTAT with RuleEngine | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | partial | No external pluggable RuleEngine, but a built-in `_beforeTokenTransfer` hook (in `ERC20Allowlistable`) enforces both the allowlist and the global pause on every transfer. |
| Upgradeability | CMTAT Upgradeable version | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | partial | Not a proxy/storage-upgradeable contract (state and logic are immutable once deployed). Functional upgrades are achieved by migrating to a new contract: successor token + `migrate` in `Shares`, and the `Modification` module in `SharesUnderAgreement`. |
| Fee payer / gasless | CMTAT with ERC-2771 module | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #b00020;">&#x2718;</span></strong> | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | n | No ERC-2771 meta-transaction / gasless module. |

##### Note

> This section can be used to detail supplementary features implemented beyond the mandatory baseline and specific cases in the target chain. For non-EVM blockchains, it MAY be relevant to explain how gasless/gas sponsorship and upgradeability work in the particular blockchain targeted.

### Forced Burn and Forced Transfer

> In the standard burn function, tokens from a frozen wallet MUST NOT be burnable. CMTAT offers `forcedTransfer` to force a transfer or a burn.
>
> If `forcedTransfer` is not available, implementations MAY implement only `forcedBurn` (as in CMTAT Light). Implementations MAY also implement both. In that case, only `forcedBurn` SHOULD burn tokens, and `forcedTransfer` SHOULD NOT burn tokens.
>
> With the CMTAT Solidity version, when `forcedTransfer` is available, `forcedBurn` is not implemented to reduce contract code size. This limitation MAY not apply to other blockchains.

##### Note

> This subsection can be used to detail the choice made by the implementation being approved.

This implementation provides neither `forcedTransfer` nor `forcedBurn` as an unconditional, issuer-discretionary operation. Instead, the issuer's ability to seize or cancel a holder's balance is deliberately constrained by a 184-day time-lock (`Recoverable`), during which the affected holder can veto the action via `cancelRecovery`. This design choice reflects the legal position that the token holder is the rightful owner of the underlying security (article 973d CO): the issuer cannot silently move or destroy tokens, and the time-lock mirrors the cancellation/annulment safeguards of Swiss CO art. 983. The drag-along mechanism in `SharesUnderAgreement` is the only path to a forced change of ownership, and it follows the shareholder agreement. The contract enforces the 20-day window and the payment to the sellers. The issuer can cancel any offer and sets the threshold above which a holder can cancel one, so the holder veto does not bind the issuer; when a drag-along is permissible, and when it must be cancelled, is defined in the shareholder agreement.

The standard burn follows the rule above: the holder's `Shares.burn` reverts for a frozen address. Tokens on a frozen address can be cancelled only by the issuer through the time-locked `Recoverable.burn`.

### Implementation Details

| Functionalities | CMTAT Solidity | Access Control (CMTAT Solidity) | Note | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|
| Mint while pause | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | Role-restricted (minter/issuer authorized) | Dedicated cross-chain mint (for example `crosschainMint`) cannot be performed while paused. | n | onlyOwner | Differs from CMTAT Solidity: the global pause flag is checked in `_beforeTokenTransfer`, which `_mint` also passes through, so minting reverts with `TransfersPaused` while paused. The bridge mint of `BridgedSharesUnderAgreement` takes the same path. |
| Burn while pause | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | Role-restricted (burner/issuer authorized) | Dedicated cross-chain burn (for example `crosschainBurn`) cannot be performed while paused. | n | onlyOwner | Differs from CMTAT Solidity: `_burn` also passes through `_beforeTokenTransfer`, so burning reverts while paused. Pause is total: no transfer, mint, burn, recovery, or migration can occur until `unpause`. |
| Self-Burn for everyone | <strong><span style="color: #b00020;">&#x2718;</span></strong> | Not permitted | Token holders cannot burn their own tokens; only authorized addresses can burn. | partial | Token holder | `Shares` has `burn(uint256)`, which returns the caller's tokens to the issuer and burns them there; it reverts for a frozen caller and while paused. `SharesUnderAgreement` has no self-burn (holders exit by unwrapping once the agreement is no longer binding), and on `BridgedSharesUnderAgreement` only the pool burns. See [Self-Burn](#self-burn). |
| Self-Burn for authorized addresses | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | Role-restricted (authorized burner) |  | y | Issuer | The issuer/owner can always burn their own tokens. |
| Standard burn on a frozen address | <strong><span style="color: #b00020;">&#x2718;</span></strong> | Not permitted in standard burn path | Requires `forcedTransfer` or `forcedBurn`. | n | — | As in CMTAT Solidity: the holder's `burn` reverts with `Allowlist_SenderIsForbidden` for a frozen address. Tokens on a frozen address are cancelled only by the issuer through the time-locked `Recoverable.burn`, the forced path. |
| Burn tokens with `forcedTransfer` | <strong><span style="color: #1e7e34;">&#x2714;</span></strong> | Role-restricted (operator/compliance authorized) | See notes above. | partial | onlyOwner, time-locked | No `forcedTransfer`. Issuer cancellation uses the time-locked `Recoverable.burn`, which also works on a frozen address. |

##### Note

> This subsection can be used to detail how the implementation being approved behaves in each case above, including the role model and the specific chain-level behavior while the token is paused or an address is frozen.

### Self-Burn

> Only the issuer and authorized addresses (not the token holder) can burn a token in CMTAT Solidity, which reflects legal requirements in several jurisdictions.
>
> The CMTA framework permits it: functionality 41, *user-approved cancel*, states that the functionality "also allows token holders to cancel their own tokens". An implementation MAY therefore offer self-burn where its legal or business context allows. The holder-authorized cancellation that the issuer performs is criterion 12; what is described here is the cancellation the holder performs alone.
>
> An implementation that does offer self-burn SHOULD state so here, together with the legal basis on which it is offered, so that an assessment records which of the two arrangements was adopted rather than leaving it to be inferred.

`Shares` offers self-burn: `burn(uint256)` moves the caller's tokens to the owner and burns them there. It is meant for a holder who has agreed with the issuer to have the shares returned and issued in a different form, for example as traditional shares; calling it without such an agreement is not recommended. It is refused for a frozen address and while the token is paused. `SharesUnderAgreement` and `BridgedSharesUnderAgreement` have no self-burn.

Legal basis: to be completed.


### Cross-Chain Bridge Support

> **This feature is NOT part of the CMTAT specification directly.** Cross-chain transferability is not a requirement of the CMTAT standard and is not part of the equivalency criteria above. It is an **optional module offered by the CMTAT Solidity implementation**, documented here only as a reference so that new implementations MAY map equivalent functionality if they choose to support bridging. An implementation MAY be fully CMTAT-equivalent without providing any cross-chain capability.

CMTAT Solidity supports cross-chain bridging through a **burn-and-mint** model rather than lock-and-mint: tokens are burned on the source chain by an authorized bridge and minted on the destination chain by an authorized bridge. Two complementary standards are implemented in the optional cross-chain module:

- **[ERC-7802](https://eips.ethereum.org/EIPS/eip-7802)** — a minimal, bridge-agnostic interface for cross-chain mint and burn. This is the primitive that any compliant token bridge can call.
- **[Chainlink CCIP](https://docs.chain.link/ccip) (Cross-Chain Token / CCT standard)** — administrative hooks (`CCIPModule`) that let the token register with the CCIP token admin registry.

A third arrangement sits **outside** the token rather than in it: **[CMTAT-LayerZero](https://github.com/CMTA/CMTAT-LayerZero)** is an adapter built on the LayerZero V2 OFT standard, which holds the bridge authorization itself and calls the token to burn on the source chain and mint on the destination chain. It ships in two forms:

- `LayerZeroAdapterERC7802` — calls the ERC-7802 entry points described above, and is the form CMTA recommends where the token implements ERC-7802;
- `LayerZeroAdapter` — calls the ERC-3643 `mint` and `burn` where the token does not, which is the reuse case described below.

Each adapter carries its own pause, controlled by the adapter owner and independent of the token's. An implementation MAY support several bridges at once; each one then holds its own authorization, so that one can be revoked without interrupting the others.

The cross-chain mint/burn entry points are **not** the standard `mint` / `burn` functions: they are dedicated functions restricted to the trusted bridge via a specific role, and they are blocked while the contract is paused (consistent with the *Mint while pause* / *Burn while pause* rows in [Implementation Details](#implementation-details)).

In CMTAT Solidity, the standard `mint` and `burn` remain available while the contract is paused: the pause check is carried by the authorization hook of each entry point (`_checkTokenBridge` is `whenNotPaused`, `_authorizeMint` is not), not by the shared mint/burn path.

An implementation that does **not** provide dedicated cross-chain entry points, and instead reuses the standard `mint` and `burn` functions for bridge operations:

- SHOULD apply the pause check to those functions on the bridge path, so that a cross-chain movement is subject to the same checks as a standard transfer;
- otherwise lets tokens keep moving across chains while transfers are frozen on each of them — a bridge burn on the source chain followed by a bridge mint on the destination chain is economically a transfer between two chains;
- SHOULD state which of the other transfer checks (freeze, partial freeze, allowlist, rule engine or transfer hook) the bridge path enforces, and why any of them is skipped.

| Requirement | CMTAT Solidity corresponding feature | Access Control (CMTAT Solidity) | Notes | Present in implementation being approved (`y/partial/n`) | Access Control (implementation being approved) | Implementation details |
|---|---|---|---|---|---|---|
| Cross-chain mint (ERC-7802) | `crosschainMint(address to, uint256 value)` | Role-restricted (`CROSS_CHAIN_ROLE`, trusted token bridge); blocked while paused | Authenticates the bridge with `msg.sender` (not `_msgSender()`) so a relayer/forwarder cannot impersonate the bridge. Emits `CrosschainMint`. | partial | Pool only (`onlyPool`) | `BridgedSharesUnderAgreement.mint(account, amount)`, callable only by the token's Chainlink CCIP burn-mint pool, not by the owner. It passes `_beforeTokenTransfer`, so it is blocked while paused and for a frozen receiver. Not the ERC-7802 signature. The home-chain tokens have no bridge mint: the home chain locks and releases. |
| Cross-chain burn (ERC-7802) | `crosschainBurn(address from, uint256 value)` | Role-restricted (`CROSS_CHAIN_ROLE`, trusted token bridge); blocked while paused | Does **not** require an ERC-20 allowance from `from`, following the Optimism Superchain ERC-20 and OpenZeppelin `ERC20Bridgeable` design. Emits `CrosschainBurn`. | partial | Pool only (`onlyPool`) | `BridgedSharesUnderAgreement.burn(amount)` burns the pool's own balance. The CCIP router first moves the holder's tokens to the pool as an ordinary transfer, subject to pause, freeze and allowlist, so the pool cannot cancel the tokens of an address that did not send them. |
| Advertise ERC-7802 support | `supportsInterface(type(IERC7802).interfaceId)` | Public (`view`) | ERC-165 discovery so bridges can detect ERC-7802 compatibility. | n | — | No ERC-165. |
| Set CCIP admin | `setCCIPAdmin(address newAdmin)` | Role-restricted (`DEFAULT_ADMIN_ROLE`) | Chainlink CCIP (CCT) integration. The CCIP admin only registers the token with the CCIP token admin registry and has no other powers; 1-step transfer, `address(0)` revokes. | partial | Factory, at deployment | No `setCCIPAdmin`. While it still owns the new token, the factory registers it through Chainlink's `registerAdminViaOwner` and offers the administrator role to a dedicated Aktionariat address, then hands the token to the issuer. |
| Get CCIP admin | `getCCIPAdmin()` | Public (`view`) | Returns the current CCIP admin. | n | — | The administrator is read from Chainlink's token admin registry. |
| Bridge burn against an allowance | `burnFrom(address account, uint256 value)` | Role-restricted (`BURNER_FROM_ROLE`); blocked while paused; **and** an ERC-20 allowance granted by `account` | Declared by the same `ERC20CrossChainModule` as the ERC-7802 entry points, and usable by a Chainlink CCIP token pool — the interface notes it carries no `data` parameter for that reason. Spends the allowance and emits `Spend` alongside `BurnFrom`. Same function as criterion 12; see the note below on when to prefer it to `crosschainBurn`. | n | — | No `burnFrom`; see cross-chain burn. |

##### Note

> - The trusted bridge holds `CROSS_CHAIN_ROLE`. A bridge MAY `renounceRole` to drop its privileges; this only deprives it of cross-chain mint/burn and has no other effect, but such a bridge should then be considered compromised and not reused.
> - `burnFrom` and `crosschainBurn` bound the bridge's authority differently, and the choice between them is a trust decision rather than a matter of style. `crosschainBurn` deliberately requires no allowance, so a bridge holding `CROSS_CHAIN_ROLE` can cancel the tokens of **any** address; `burnFrom` spends an allowance, so the amount a bridge can cancel is capped per holder by what that holder has approved, and a compromised bridge cannot reach a holder who has approved nothing. The cost is that the holder MUST approve first, which adds a transaction to the bridge flow and does not suit a design in which the bridge burns without the holder acting.
> - CMTAT Solidity also exposes self-`burn` (guarded by `BURNER_SELF_ROLE`) alongside bridging, likewise role-restricted and blocked while paused.
> - This subsection can be used to detail whether and how the implementation being approved supports bridging, which standard(s) or bridge(s) it targets, and the trust/role model applied to the bridge on the target chain. For non-EVM blockchains, ERC-7802 and CCIP may not be directly applicable; an equivalent burn-and-mint bridge model MAY be documented instead.

Only `SharesUnderAgreement` is bridged, through Chainlink CCIP, and not by burn-and-mint on the home chain. On Ethereum mainnet the tokens leaving the chain are locked in a per-token `ERC20LockBox` behind a `LockReleaseTokenPool`; on the destination chain a `BridgedSharesUnderAgreement` at the same address is minted and burned by its `BurnMintTokenPool` only. The supply on the home chain therefore always contains the bridged supply. Pool and lockbox are owned by the issuer. The token has no bridge role of its own: the pool address is set by the owner with `setPool`.

The bridge path enforces the same checks as a transfer on both chains: leaving a chain is an ordinary transfer to the pool or lockbox, and arriving is a mint or a release, all through `_beforeTokenTransfer` (pause, freeze, allowlist). Pause, freeze and allowlist state are kept per chain and are not synchronised. See `doc/multichain.md`.


### Privacy and Confidentiality

> **This section is NOT part of the CMTAT specification and is NOT an equivalency criterion.** CMTAT Solidity targets public EVM chains, where all token state is readable by anyone. This section exists so that an implementation targeting a blockchain or a distributed ledger offering some level of privacy or confidentiality can document what stays public, what is hidden, and who is still able to read it.
>
> On a public EVM chain, every element of the table below is public: contract storage is readable by any node even when a variable is declared `private` in Solidity, and every transfer, mint, burn, freeze, and allowlist update is visible in the transaction data and in the emitted events. An implementation on a privacy-enabled ledger MAY hide part of this state. It MUST then document how the hidden state is protected, and who can still read it — in particular whether the issuer retains the visibility required by the CMTAT features it claims (snapshot, dividend, forced transfer, freeze).
>

#### Visibility values

| Value | Meaning |
|---|---|
| `public` | Readable by anyone with access to the ledger, as in CMTAT Solidity. |
| `private` | Not readable from the ledger; only the holder of a specific right (private key, view key, role, node, disclosure credential) can read it. |
| `partial` | Partly hidden — for example the amount is encrypted but the participants are public, the value is visible only to the parties of the transaction, or it is disclosed only in aggregated or delayed form. |

#### Privacy table

| Data | Visibility in CMTAT Solidity | Visibility in the implementation being approved (`public/private/partial`) | Available to the issuer (`y/n`) | Other readers (role or address) | Implementation details |
|---|---|---|---|---|---|
| Balance of an address | `public` — `balanceOf` is a public view function and the balance mapping is readable from storage | `public` | y | everyone | `balanceOf`. |
| Transfer amount | `public` — carried in the transaction calldata and in the `Transfer` event | `public` | y | everyone | Calldata and `Transfer` event. |
| Transfer participants (sender and recipient) | `public` — indexed `from` and `to` in the `Transfer` event | `public` | y | everyone | `Transfer` event. |
| Total supply | `public` — `totalSupply` is a public view function; mint and burn are publicly traceable | `public` | y | everyone | `totalSupply`. |
| Token decimals | `public` — `decimals` is a public view function | `public` | y | everyone | `decimals`, always `0`. |
| Frozen / blacklisted addresses | `public` — `isFrozen` / `getFrozenTokens` are public view functions and freeze operations emit events | `public` | y | everyone | `isFrozen` / `isRestricted`, `AddressTypeUpdate` event. |
| Allowlisted / whitelisted addresses (if applicable) | `public` — `isAllowlisted` (CMTAT Allowlist) and `isAddressListed` (Rules whitelist) are public view functions | `public` | y | everyone | `isAllowed`, `isAdmin`, `AddressTypeUpdate` event. |

#### Readers

> Typical readers to consider when filling the *Other readers* column. An implementation SHOULD list every case that applies, not only the most restrictive one:
>
> - **everyone** — the value is public on the ledger;
> - **the account holder** — an address can read its own balance and its own transfers, but not those of other holders;
> - **the counterparty of a transfer** — sender and recipient both see the amount, third parties do not;
> - **the issuer or an administrator role** — able to read all balances, typically because the corporate actions covered by this document (snapshot, dividend, forced transfer, freeze) require it;
> - **an auditor, a regulator, or a court-appointed third party** — granted a read credential (view key, decryption share, observer node) permanently or on request;
> - **the operator of the ledger or the validator nodes** — on a permissioned ledger the nodes hosting the data may see it even when the public cannot;
> - **nobody** — the value is recoverable only by the key holder, and is lost with the key.

##### Note

> This subsection is here to provide additional notes regarding privacy and confidentiality. It SHOULD describe **how privacy and confidentiality work on the particular blockchain targeted**, for example: encrypted balances under homomorphic encryption, a shielded pool with zero-knowledge proofs and view keys, confidential amounts with range proofs, per-participant data segregation on a permissioned ledger, or off-chain balances anchored on-chain by a commitment.
>
> It SHOULD also state the consequences for the CMTAT features: how the total supply can be audited when individual balances are hidden, how a snapshot or a dividend is computed on hidden balances, how the freeze and allowlist checks are enforced without revealing the lists, and what an issuer, an auditor, or a regulator has to do to obtain a disclosure.
>
> Privacy MUST NOT remove a mandatory capability: if the issuer cannot read a balance, the implementation MUST still explain how it performs the operations the mandatory criteria require on that balance.

The tokens run on public EVM chains without any confidentiality layer; all state is public.


## Supplementary features

> This section MAY be used to document supplementary features beyond the CMTAT standard that are present in the implementation being approved.

The following features go beyond the CMTAT baseline:

- **Time-locked recovery of lost shares (`Recoverable`).** Anyone can initiate a recovery of a balance to a new address by posting a `DeterrenceFee` deposit; the owner can also initiate recovery or an issuer burn. Execution requires a 184-day delay (`RECOVERY_DELAY`, aligned with Swiss CO art. 983), during which the holder of the "lost" address can cancel it via `cancelRecovery`. This provides a lawful path to restore access to shares whose keys were lost, without giving the issuer unilateral seizure power. `cancelRecoveryOnOwnedContract` lets the owner of a contract-typed holder cancel a recovery targeting it.

- **Deterrence fee (`DeterrenceFee`).** Recovery and drag-along proposals require an ETH deposit (e.g. `deter(1)` / `deter(100)`) to discourage spurious or malicious proposals.

- **ERC-677 `transferAndCall`.** Enables single-transaction transfer-and-notify flows (e.g. wrapping, trading) on top of plain ERC-20 transfers.

- **Successor migration (`Shares`).** The owner can set an `ISuccessorToken` via `setSuccessor`; holders then call `migrate()` / `migrate(amount)` to move their tokens to the successor (the tokens are burned on arrival and the successor is notified to re-issue), supporting voluntary, holder-driven upgrades to a new token version.

- **Mint-and-wrap (`Shares`).** `mintAndWrap` / `batchMintAndWrap` mint base shares and atomically wrap them into a `SharesUnderAgreement`-style wrapper in one transaction, managing the required allowance internally.

`SharesUnderAgreement`-specific supplementary features:

- **Wrapping / unwrapping.** `wrap` escrows base shares 1:1 and mints wrapped shares; `unwrap` (only once the contract is non-binding) burns wrapped shares and returns the proportional base balance via `convertToBase`. `mintFromBase` lets the base token wrap freshly minted shares directly. A `binding` flag controls whether holders may unwrap. Once non-binding, the issuer can propose to complete the unwrap for a holder (`proposeUnwrap`); the holder or the issuer can cancel during a 20-day delay, after which anyone can `executeUnwrap`, always to the holder's own address. All of this lives in the `Wrapping` module, which `DragAlong` and `Modification` build on.

- **Drag-along (`DragAlong`).** `offerAcquisition` lets a buyer make a priced acquisition offer; after a 20-day veto window (during which the owner, the buyer, or any holder of more than `dragAlongVetoBips` of the wrapped supply, 33% by default, can `cancelOffer`), `acceptOffer` force-sells all wrapped shares to the buyer, pays holders in the offered currency, makes the proceeds the new base, and terminates the agreement so holders can unwrap to collect. The owner sets the threshold with `setDragAlongVetoBips`, without limits and with immediate effect, also for a pending offer.

- **Governed migration / termination / cancellation (`Modification`).** The owner or any holder of more than `modificationVetoBips` of the wrapped supply (10% by default) can `proposeMigration` (move the underlying to a successor), `proposeTermination` (lift the binding), or — owner only — `proposeCancellation` (burn the escrowed base for reissuance elsewhere) and `proposeInternalMigration`. Each proposal has a 20-day veto delay before `executeMigration`, and can be vetoed via `cancelMigration` by the owner or any holder above the same threshold. The owner sets it with `setModificationVetoBips`, without limits and with immediate effect, also for a pending proposal.

- **Base-recovery defense.** `cancelBaseRecovery` lets the wrapper defend against an attempt to recover the base tokens it holds in escrow.

Multichain:

- **Bridged representation (`BridgedSharesUnderAgreement`).** On other chains the wrapper is represented by a token at the same address, minted and burned only by its Chainlink CCIP pool against tokens locked on the home chain. It shares the base contracts of this assessment (`ERC20Named`, `ERC20Allowlistable`, `Recoverable`), so name, symbol, terms, zero decimals, pause, freeze, allowlist and the time-locked recovery and burn apply there as well. The issuer cannot mint it. Pause, freeze and allowlist are enforced per chain and are not synchronised.

## Conclusion

> This section MUST describe, in broad terms, **how the implementation being approved works technically**, so that a reader who has not gone through the tables can understand the design and its main differences with the CMTAT specification. It SHOULD cover at least the following points:
>
> - **Token model**: the underlying token primitive of the target blockchain (for example ERC-20, SPL token, Soroban token interface, UTXO-based asset), and how balances, total supply, and decimals are represented.
> - **Architecture**: single contract or several modules/programs, how they are linked (inheritance, composition, external calls, on-chain registry), and the upgradeability strategy (proxy, native chain upgrade, immutable with redeployment).
> - **Access control model**: which roles exist, who holds the administrator role, how roles are granted and revoked, and how these roles map to the CMTAT roles.
> - **Transfer control flow**: which checks are applied on a transfer (pause, freeze, partial freeze, allowlist, rule engine or transfer hook), in which order, and where this logic lives (inside the token, in an external module, or in the chain runtime).
> - **Issuance and cancellation**: the mint and burn paths, forced transfer and forced burn, and the behaviour on a frozen address or while the contract is paused.
> - **Data and metadata storage**: how terms, `tokenId`, debt attributes, and credit events are stored (on-chain state, hash with off-chain document, or chain-native metadata).
> - **Main differences with the CMTAT Solidity implementation**, and the reason for each one (chain constraints, legal context, performance, code size).
> - **Known limitations** and features that are planned but not yet implemented.
>
> The [Summary](#summary) gives the counts; this section gives the technical explanation behind them and MUST stay consistent with it.

- **Token model**: ERC-20 tokens on Ethereum. `Shares` is the share token; `SharesUnderAgreement` wraps it 1:1 for shares bound by a shareholder agreement; `BridgedSharesUnderAgreement` represents the wrapper on other chains. Balances are a mapping in the token (`ERC20Flaggable`), whose upper 32 bits per address hold the allowlist flags. Decimals are fixed at zero.
- **Architecture**: each token is a single immutable contract composed by inheritance (`ERC20Flaggable`, `ERC20Named`, `ERC20Allowlistable`, `Recoverable`, and for the wrapper `Wrapping`, `DragAlong`, `Modification`). There is no proxy. A new version is a new contract that holders migrate to: a successor token for `Shares`, a governed migration for the wrapper. A factory deploys base token, wrapper and bridge components of a company at predictable addresses and hands them to the issuer.
- **Access control model**: one role, the owner (`Ownable`), typically the issuer's multi-signature wallet. It holds the CMTAT roles of minter, burner, pauser, enforcer and allowlist manager at once. `transferOwnership` passes it on, the zero address ends it. A few rights lie with holders: a holder can object to a recovery or assisted unwrap aimed at its address, and holders above thresholds set by the owner can veto a drag-along (33% of the wrapped supply by default) and propose or veto a migration or termination (10% by default).
- **Transfer control flow**: every transfer, mint and burn runs through one hook in the token, which checks the pause, then the frozen state of receiver and sender, then the allowlist. A violation reverts. No external rule engine is called.
- **Issuance and cancellation**: the owner mints `Shares`; wrapped tokens arise only by wrapping base tokens; bridged tokens only through the CCIP pool. The issuer cancels through a burn that takes effect after 184 days unless the holder objects, and a holder who is not frozen can hand in `Shares` for cancellation. There is no discretionary forced transfer or forced burn; recovery of lost tokens and the drag-along follow the same time-locked pattern. Nothing can be minted or burned while paused, and a frozen address can only return tokens to the issuer.
- **Data and metadata storage**: name, symbol, terms (a URL) and, on `Shares`, the token id are strings in contract storage, changed by the owner with an event. There are no debt attributes or credit events.
- **Main differences with CMTAT Solidity**: a single owner instead of roles; time-locks with a holder veto instead of discretionary enforcement, because the holder owns the security; deactivation in two steps instead of one call; a pause that also stops minting and burning; an allowlist built into the token instead of an external rule engine; self-burn on `Shares`; lock-and-release on the home chain instead of burn-and-mint; no snapshot, dividend or debt modules.
- **Known limitations**: no partial freeze, no on-chain snapshots, no ERC-7802 or ERC-165 interface, no gasless transfers in the token. Pause, freeze and allowlist are not synchronised between chains. None of these is planned.

The non-numbered tables are answered in place. In short: the restriction catalogue is covered by the built-in allowlist and freeze only; of the extended features the integrated allowlist is present and forced transfer, forced burn, rule engine and upgradeability are covered in part; the pause blocks minting and burning, unlike CMTAT Solidity; bridging uses dedicated pool-only functions on the destination chain; everything is public.

## Reference

Submodules used in this project and current checked-out versions:

| Submodule | Repository | Version | Commit |
|---|---|---|---|
| CMTAT | https://github.com/CMTA/CMTAT | `v3.3.0-rc3` | `658672f190d56d3f61663a7d6d51962b8980df70` |
| SnapshotEngine | https://github.com/CMTA/SnapshotEngine | `v0.5.0` | `aa089353605cd1b0e555d22b62aa4fbeaae7df25` |
| RuleEngine | https://github.com/CMTA/RuleEngine | `v3.0.0-rc6` | `ca75429c581a2eb9043e4719561e941d0b2e1206` |
| Rules | https://github.com/CMTA/Rules | `v0.6.0` | `283efe723225c89729fd618852a9c2705a47180b` |
| CMTAT-Confidential | https://github.com/CMTA/CMTAT-Confidential | `v1.0.0` | `285ed93721dfbbc147932bd450aa057126e70e84` |
| CMTAT-LayerZero | https://github.com/CMTA/CMTAT-LayerZero | `v0.2.0` + 1 commit | `e57ca4f076e44ed5a08fdfce9379e2a82925d7cf` |
| private-CMTAT-aztec | https://github.com/taurushq-io/private-CMTAT-aztec | `0.1.1` + 25 commits | `61f4220d5565840fd4fcdd2b723c9f55eb824c60` |

The first four are the implementations the criteria are mapped against. The last three are referenced by the [Cross-Chain Bridge Support](#cross-chain-bridge-support) and [Privacy and Confidentiality](#privacy-and-confidentiality) sections, which are outside the equivalency count.
