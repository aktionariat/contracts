// SPDX-License-Identifier: BUSL-1.1
// Copyright (c) 2020-2026 Aktionariat AG (aktionariat.com)

pragma solidity 0.8.39;

/**
 * @title DragAlong
 * @author Luzius Meisser, luzius@aktionariat.com
 * @author Murat Ögat, murat@aktionariat.com
 *
 * Executes a drag-along clause, forcing minority shareholders to sell their shares to a buyer.
 * The drag-along can be proposed by anyone and can be executed after a 20 day delay.
 * It can be cancelled by the contract owner or any holder of more than 'dragAlongVetoBips' of the wrapped tokens at any time before execution.
 * Shareholders without wrapped tokens, or unable to act on them, object through the issuer, who can always cancel.
 * Sellers get paid in the specified currency token directly from the buyer.
 */
import "./Wrapping.sol";
import "../../utils/SafeERC20.sol";
import "../../utils/DeterrenceFee.sol";

abstract contract DragAlong is Wrapping, DeterrenceFee {

    using SafeERC20 for IERC20;

    struct Offer {
        address buyer; // 160 Bits
        uint64 timestamp; // 64 Bits
        IERC20 currency; // 160 Bits
        uint256 pricePerShare; // 256 Bits — currency units paid per wrapped unit at execution
	}

    uint64 public constant DRAG_PROPOSAL_DELAY = uint64(20 days);

    Offer public latestOffer;

    uint16 public dragAlongVetoBips = 3300; // a holder of more than this share of the wrapped tokens can cancel an offer

    error NoOfferFound();
    error OfferPending();
    error CannotCancel();
    error DragAlongTooEarly(uint256 earliest, uint256 timeNow);

    event OfferMade(address sender, IERC20 currency, uint256 pricePerShare, string message);
    event OfferDenied(address sender, string message);
    event OfferAccepted(address sender, address buyer, uint256 tokens, address currency, uint256 pricePerShare, uint256 totalPrice);
    event DragAlongVetoBipsSet(uint16 bips);

    constructor() {
        emit DragAlongVetoBipsSet(dragAlongVetoBips);
    }

    /**
     * Sets the share of the wrapped tokens above which a holder can cancel an offer, also a pending one.
     */
    function setDragAlongVetoBips(uint16 bips) external onlyOwner {
        dragAlongVetoBips = bips;
        emit DragAlongVetoBipsSet(bips);
    }

    /**
     * Make an acquisition offer for the underlying tokens.
     *
     * The buyer commits to paying 'pricePerShare' currency units per wrapped unit. The total price
     * is computed at execution time as 'pricePerShare * totalSupply()'. If new shares are tokenized
     * during the proposal delay, the buyer pays proportionally more so existing holders are not
     * diluted in their per-share proceeds. The buyer must approve enough currency to cover the
     * worst-case total they are willing to pay.
     *
     * If the acquisition offer is not denied by the issuer or a holder of more than 'dragAlongVetoBips' of the outstanding tokens,
     * the offer can be executed.
     *
     * Offers can only be made while the agreement is binding. The drag-along right stems from the agreement,
     * so a terminated wrapper, which merely holds the backing for holders who have not unwrapped yet, accepts none.
     *
     * The ability to execute an acquisition does not necessarily mean that you are also legally allowed to.
     * It is the responsibility of the caller to ensure that all contractual preconditions for the execution of the acquisition have been met,
     * as typically laid out in a shareholder agreement.
     */
    function offerAcquisition(IERC20 currency, uint256 pricePerShare, string calldata message) external payable requireBinding deter(100) returns (Offer memory) {
        if (address(latestOffer.buyer) != address(0)) revert OfferPending();
        latestOffer = Offer({ buyer: msg.sender, timestamp: uint64(block.timestamp), currency: currency, pricePerShare: pricePerShare });
        emit OfferMade(msg.sender, currency, pricePerShare, message);
        return latestOffer;
	}

    modifier offerPresent() {
        if (address(latestOffer.buyer) == address(0x0)) revert NoOfferFound();
        _;
    }

    /**
     * Cancels the current offer.
     * 
     * Being able to cancel an offer does not mean that you are also legally allowed to.
     */
    function cancelOffer(string calldata message) external offerPresent {
        if (!canCancelOffer(msg.sender)) revert CannotCancel();
        delete latestOffer;
        emit OfferDenied(msg.sender, message);
    }

    /**
     * Returns whether the given address can cancel the current offer.
     */
    function canCancelOffer(address holder) public view offerPresent returns (bool) {
        return holder == owner || balanceOf(holder) > totalSupply() * dragAlongVetoBips / 10000 || latestOffer.buyer == holder;
    }


    function checkExecution() public view offerPresent {
        if (block.timestamp < latestOffer.timestamp + DRAG_PROPOSAL_DELAY) revert DragAlongTooEarly(latestOffer.timestamp + DRAG_PROPOSAL_DELAY, block.timestamp);
    }
    
    /**
     * Accepts the current offer once the proposal delay has passed.
     *
     * Like making an offer, accepting one requires a binding agreement. A termination executed while an offer
     * was pending clears the offer, so this check only matters as a second line of defence.
     */
    function acceptOffer() public offerPresent requireBinding {
        checkExecution(); // reverts if sender is not allowed to execute yet

        IERC20 wrappedToken = base;
        Offer memory offer = latestOffer;
        delete latestOffer; // clear the offer to prevent reentrancy

        uint256 balance = wrappedToken.balanceOf(address(this));
        uint256 totalPrice = offer.pricePerShare * totalSupply(); // priced at execution time so new tokenizations during the delay do not dilute per-share proceeds
        offer.currency.safeTransferFrom(address(offer.buyer), address(this), totalPrice);
        wrappedToken.safeTransfer(address(offer.buyer), balance);

        replaceBase(offer.currency);  // make the purchase proceeds the new base
        terminate(); // allow token holders to unwrap and collect proceeds

        emit OfferAccepted(msg.sender, offer.buyer, balance, address(offer.currency), offer.pricePerShare, totalPrice);
    }

}