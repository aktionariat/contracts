# Not a bug

Behaviour of the contracts on `master` that looks like a bug and is not. Each entry says what a reporter sees and why it is accepted. Behaviour described in the other files of this directory is not a bug either; it is the design. A report about anything in this file or those is rejected with a standard reply and no further communication. See [SECURITY.md](../SECURITY.md) for the bug bounty.

## Acknowledged in the 2026 security review

- **M-05 One market per allowlist regime.** A `SecondaryMarket` cannot serve free-float and allowlisted holders at once. A company that runs both deploys two markets. `allowlist.md`
- **L-04 Bank orders reserve no inventory.** On-chain buyers can empty `DirectInvestment` before a bank order settles. The issuer tops up and delivers again; nobody loses funds. `market.md`
- **L-05 The fee is not in the signed intent.** The trading fee can change between signing and settlement. It is bound to one market and capped at 5% by the contract. `secondarymarket.md`
- **L-06 The recovery fee is taken up front.** `initRecovery` charges the deterrence fee without checking whether the recovery will be executable after 184 days. The fee exists to deter claims; the claimant chooses to pay it. `recoverable.md`
- **L-07 No on-chain veto while a recovery is pending.** A holder who cannot act on-chain has no veto over a drag-along or migration. They object through the issuer, who can cancel at any time and is accountable for what it lets through. `draggable.md`
- **I-01 `DirectInvestment` accepts zero addresses.** The factory rejects them, the constructor does not. `Ownable` takes the zero address on purpose: `transferOwnership(address(0))` renounces ownership.
- **CR-1 to CR-3 Issuer centralisation.** Uncapped issuance can dilute a holder's veto, freeze, pause and market closure have no expiry, and the issuer sets the deterrence fees it is itself exempt from. The issuer is trusted under the trust model.

## Veto thresholds are set by the issuer

The 2026 security review describes a fixed veto of 10% for drag-along offers and migrations. That is no longer the design. The issuer sets two separate thresholds, `dragAlongVetoBips` and `modificationVetoBips` (both 10% by default), see [draggable.md](draggable.md#veto-thresholds). A report that relies on the fixed 10%, quoting the review or an earlier version of the code, is rejected.

The issuer is a trusted actor. The holder veto is not a protection against the issuer, and what holders are entitled to is defined in the shareholder agreement. None of the following is a bug:

- The issuer sets a threshold so high that no holder can veto, or just above the balance of a particular holder.
- The issuer sets a threshold so low that every holder can cancel offers, or propose and cancel migrations.
- The issuer changes a threshold while an offer or proposal is pending, including one it made itself or supports, and the change applies to it immediately.
- The setters have no minimum, maximum, delay or holder approval, and accept values above 10000, which act like 10000.
- The issuer sets the two thresholds apart, so that a holder can veto a migration but not a drag-along offer, or the reverse.
- Several holders who are above a threshold only together cannot veto. The threshold is per address.

## Rejected reports

Reports we received and rejected, with the reason. A new report that fails for one of these reasons is rejected the same way, whether or not its exact scenario is listed.

The reasons:

- **Not noticed.** The attack works only if Aktionariat or the issuer fails to notice an on-chain state they check as part of their process: a squatted address, a pending offer or proposal, a changed signer set.
- **Against procedure.** The attack needs Aktionariat to deploy or configure contracts in an order or a way its deployment procedure rules out.
- **Recoverable.** The resulting state is undone with the ordinary powers of the issuer or Aktionariat. Nothing is lost or locked.
- **No gain.** The attacker pays fees, gas or capital and ends up with nothing.
- **Bad dependency.** The attack needs a payment token, CCIP or another external dependency to misbehave, or a trusted party to accept a malicious one.
- **Issuer configuration.** The attack needs a setup the issuer chose knowingly, such as a market without a router.
- **Needs the victim's signature.** The attack needs a holder or signer to sign a transaction or message the attacker prepared. Phishing and social engineering are excluded by the rules.

The reports:

- **Multisig factory salt squatting.** Anyone can create a wallet for a salt first, with their own signers or with none at all. *Not noticed*: Aktionariat sees at deployment that the address is already set up and uses another salt. Nothing is sent to an address before its wallet exists.
- **Remote wallet trusts its Ethereum address.** A wallet on another chain accepts signers from whoever holds its address on Ethereum. *Against procedure*: the Ethereum wallet is always created first. *Not noticed*: a hijacked Ethereum address is seen before anything is deployed against it.
- **Remote signer set differs from Ethereum.** Anyone can call `sync`; it sends the powers stored on Ethereum, not ones the caller picks. A late or retried sync restores a revoked signer, a sync that leaves out a removed signer does not clear it on the remote chain, a sync removes the last signers of a remote wallet, or a signer is set on the remote chain directly. *Not noticed* and *recoverable*: anyone syncs the Ethereum state again. *No gain*: the attacker pays for a message that is overwritten. A former signer who holds a sync back on purpose and uses the restored power is covered too. *Issuer configuration*: sole signatory power is given to a known person, who answers for its misuse.
- **Sync gas limit.** A sync that adds several new signers in one message exceeds the fixed gas limit of the callback and is not applied on the remote chain. A wallet created on another chain starts without signers and receives them by sync only. *Recoverable*: the signers are synced in smaller lists. *No gain*: nobody obtains anything.
- **Zero-price drag-along offer.** `offerAcquisition` accepts any price, including zero. *Not noticed*: the offer is public for 20 days and the issuer or any holder above the drag-along threshold cancels it. *No gain*: the offeror loses the deterrence fee on every attempt.
- **Malicious offer currency.** A currency that delivers less than requested, changes behaviour at execution or calls back into the wrapper settles the buyout short. *Bad dependency*: the issuer and holders accept the currency when they let the offer stand, and cancel an offer in a malicious one.
- **Malicious or late migration.** A migration to a successor that keeps the base tokens or whose code can change before execution, to the wrapper itself, or one proposed after termination or left standing through one, would move or burn the backing. *Not noticed*: every proposal is public for 20 days and the issuer cancels it.
- **Pause is per token.** Pausing the wrapper stops its own transfers, not a pending migration or offer that moves the base tokens it holds. *Not noticed*: the proposal is public for 20 days and the issuer cancels it or pauses the base token as well. *No gain*: with an ordinary successor nobody obtains anything.
- **Veto in a very small supply.** With very few wrapped shares, a holder of a single share can propose and cancel: fewer than ten at a threshold of 10%, fewer than four at 33%. *No gain*: that one share is above the threshold; this is the veto. `draggable.md`
- **Wrapping dilutes the veto.** Someone wraps further base shares and a holder just above a veto threshold falls below it. *Not noticed*: an offer or migration is still public for 20 days and the issuer cancels it; holders below the threshold object through the issuer. `draggable.md`
- **Wrapping during an offer raises its price.** Someone wraps further base shares while an offer is pending, the total exceeds the buyer's approval and `acceptOffer` reverts. *Recoverable*: the buyer approves more than the total at proposal time. *No gain*: the holder keeps its shares and obtains nothing. `dragalong.md`
- **Dust fills accumulate rounding.** Splitting a match into many tiny fills rounds each by up to one currency unit against the later intent. *Issuer configuration*: needs a market without a router, since the router decides how a match is split, and a currency with few decimals for the units to matter. The holder's allowance caps the exposure.
- **A holder above the threshold replaces a pending proposal.** A holder above the modification threshold overwrites a migration or termination with its own and restarts the 20 days, or one above the drag-along threshold cancels every offer. *No gain*: that holder can cancel any proposal anyway; this is the veto. `draggable.md`
- **Base tokens sent to the wrapper without wrapping.** They go to the buyer in a drag-along and pro rata to the holders on unwrap. *No gain*: the sender gave them away.
- **Wrapped tokens burned without their backing.** After the issuer burns a lost holder's wrapped tokens, the wrapper holds more base tokens than there are wrapped ones, and someone who wraps afterwards shares in the excess on unwrap. Where the excess does not divide evenly, each unwrap rounds down and the order of the unwraps decides who receives the remainder. *Issuer configuration*: the issuer chooses to burn the wrapped tokens and to leave their base tokens in the wrapper.
- **Recovery claim with the zero address as recipient.** Anyone can file a claim that names no recipient, which only the issuer could complete, as a burn. *Recoverable*: the issuer clears it with `cancelRecovery(address)`. *No gain*: the claimant loses the deterrence fee and blocks no more than any other claim does. `recoverable.md`
- **Recovery claim against the wrapper or the lockbox.** `initRecovery` accepts any address with a balance, so a claim can name the wrapper, or the predicted address of a market or direct investment that is not deployed yet and to which the claimant sent a share, also in combination with a pending migration or with a drag-along offer accepted after the claim has emptied the wrapper. *Not noticed*: the claim is public for 184 days; anyone clears it with `cancelBaseRecovery` and the issuer with `cancelRecovery(address)`. *No gain*: the claimant loses the deterrence fee. `recoverable.md`, `multichain.md`
- **Freeze is per token and per chain.** A holder frozen on the base token can still move wrapped tokens, and the reverse. *Not noticed*: the issuer freezes the address on every token and chain where it holds. `multichain.md`
- **Wrapper without an owner.** After the issuer gives up ownership of a wrapper without pausing it, a frozen holder can unwrap, and a migration proposed by a holder above the modification threshold can only be cancelled by another such holder. *Issuer configuration*: the issuer gives up ownership knowing that the token keeps transferring and that nobody administers it any more; it pauses first to deactivate the token. `allowlist.md`
- **Bridged receivers become Allowed on arrival.** A holder bridges to an address the issuer never typed. *Issuer configuration*: the issuer enables a chain knowing that arrival there works like a mint. `multichain.md`
- **Contracts added later are not typed.** A market or direct investment added to an existing company through the factory is not Allowed on a restricted wrapper until the issuer types it. *Recoverable*: the issuer types the contract. *No gain*: nobody obtains anything.
- **Chosen `creation`.** An intent signed with a future `creation`, or signed again with a later one, counts as the later order and takes the spread. *Issuer configuration*: needs a market without a router. *No gain*: an intent cannot settle before its `creation`, so one dated ahead and matched by the router after that date gets the price a fresh intent signed that day would get. Nobody trades worse than their signed limit. `secondarymarket.md`
- **`executableTrade` overstates.** For fractional prices the view returns an amount whose settlement reverts. *No gain*: nothing settles.
- **`transferAndCall` returns false.** The transfer stands when the receiver returns false. *No gain*: the sender moved its own tokens and is told so.
- **A single-signature signer controls the wallet.** A signer with power 1 changes the signer set alone, or co-signs for a signer with a higher power, so in a wallet with mixed powers the lowest one decides. *Issuer configuration*: power 1 is sole signatory power; a signer's power is the number of signatures its transaction needs. `multisig.md`
- **Removing a co-signer leaves the wallet unusable.** The signers remove one of them and the remaining ones need more signatures than there are signers left. *Issuer configuration*: the signers choose the powers and sign the removal themselves; they lower the remaining powers first.
- **Pending signatures survive a signer's removal.** A transaction signed by a signer who is then removed fails without using its nonce, and is executable again once the same address is re-added with the same power. *Issuer configuration*: the signers re-add the address themselves, and the signature is that signer's own. *Recoverable*: the signers use the nonce.
- **32-bit contract id.** Signatures for one wallet are valid on another whose address shares the low 32 bits and that has the same signers. *Against procedure*: a company only funds wallets Aktionariat deployed for it. *No gain*: a colliding wallet created by someone else holds nothing.
- **Signer's own transaction replayed on the wallet.** A legacy transaction a signer signs for their own account, with the wallet's contract id as gas price, is valid for the multisig. *Needs the victim's signature.*
- **`AuthorizedCall` signatures.** A signed call has no expiry, its function name is checked by selector only, and a call with data to an address without code counts as executed. *Recoverable*: the signer uses the nonce. *No gain*: a call to an address without code gives the relayer nothing; the signer chose the target. *Needs the victim's signature.*
- **PaymentHub change sweeps the router.** The change of a purchase paid in another currency or in ETH is the router's whole balance of that token, so a buyer also receives what others left in the Universal Router. *PaymentHub does not hold funds*: nothing of the hub, the issuer or a buyer is in that balance.
