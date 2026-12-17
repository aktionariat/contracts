// SPDX-License-Identifier: BUSL-1.1
// Copyright (c) 2020-2026 Aktionariat AG (aktionariat.com)

pragma solidity 0.8.39;

/**
 * @title Recoverable
 * @author Luzius Meisser, luzius@aktionariat.com
 * @author Murat Ögat, murat@aktionariat.com
 *
 * This contract manages recovery of tokens on a lost address to a new recipient address.
 * Anyone can propose a recovery against the deterrence fee, the contract owner for free. It can be
 * executed after a delay of 184 days and cancelled at any time before that by the contract owner or
 * by the holder of the "lost" address, whose ability to do so proves that the address is not lost.
 * A recovery with the zero address as recipient is a burn, which only the owner can propose.
 */

import "../../utils/Ownable.sol";
import "../../utils/DeterrenceFee.sol";
import "../../ERC20/ERC20Flaggable.sol";

abstract contract Recoverable is ERC20Flaggable, DeterrenceFee {

    // In analogy to the Swiss code of obligations Art. 983, we set the recovery delay to 6 months (never more than 184 days)
    uint256 public constant RECOVERY_DELAY = 184 days;

    mapping(address lostAddress => Recovery recovery) public recoveries;

    struct Recovery {
        address recipient;
        uint40 timestamp;
	}
    
    error RecoveryNoBalance(address lostAddress);
    error RecoveryInProgress(address lostAddress);
    error RecoveryNotFound(address lostAddress);
    error RecoveryTooEarly(uint256 timestamp);
    error NotRecovery();
    error NotBurn();

    event RecoveryInitiated(address lostAddress, address recipient, uint256 amount);
    event RecoveryDeleted(address lostAddress);
    event Recovered(address lost, address target, uint256 amount);
    event Burned(address lost, uint256 amount);

    function initBurn(address target) external onlyOwner returns (Recovery memory) {
        return initRecovery(target, address(0x0));
    }

    function initRecovery(address lostAddress) external payable returns (Recovery memory) {
        return initRecovery(lostAddress, msg.sender);
    }
    
	function initRecovery(address lostAddress, address recipient) public payable deter(1) returns (Recovery memory) {
        uint256 balance = balanceOf(lostAddress);
        if (balance == 0) revert RecoveryNoBalance(lostAddress);
        if (recoveries[lostAddress].timestamp != 0) revert RecoveryInProgress(lostAddress);

        Recovery memory recovery = Recovery({ recipient: recipient, timestamp: uint40(block.timestamp) });
        recoveries[lostAddress] = recovery;
        emit RecoveryInitiated(lostAddress, recipient, balance);
        return recovery;
	}

    function cancelRecovery() external {
        deleteRecovery(msg.sender);
    }

    /**
     * Cancel a recovery for a contract you own.
     */
    function cancelRecoveryOnOwnedContract(Ownable ownedContract) external {
        if (ownedContract.owner() != msg.sender) revert Ownable_NotOwner(msg.sender);
        deleteRecovery(address(ownedContract));
    }

    function cancelRecovery(address lostAddress) public onlyOwner {
        deleteRecovery(lostAddress);
    }

    function deleteRecovery(address lostAddress) internal {
        if (recoveries[lostAddress].timestamp == 0) revert RecoveryNotFound(lostAddress);
        delete recoveries[lostAddress];
        emit RecoveryDeleted(lostAddress);
    }

    function burn(address lostAddress) external onlyOwner {
        burn(lostAddress, balanceOf(lostAddress));
    }

    /**
     * Burns the indicated number of share tokens on the target address.
     * 
     * Burning tokens can indicate that the underlying shares have been cancelled.
     * But it could also be a preparatory step for re-issuing the shares in a different form
     * or as a new token on a different chain.
     *
     * Like the holder's own burn, the tokens are returned to the owner and burned there, so that
     * a restricted (frozen) lost address can be burned as well: it may only send to the owner.
     */
    function burn(address lostAddress, uint256 balance) public onlyOwner {
        address target = prepare(lostAddress);
        if (target != address(0x0)) revert NotBurn();
        _transfer(lostAddress, owner, balance);
        _burn(owner, balance);
        emit Burned(lostAddress, balance);
    }

    /**
     * Completes a recovery by moving the whole balance of the lost address to the target chosen in
     * 'initRecovery'. The move is subject to the transfer rules. A restricted (frozen) lost address
     * can only send to the owner, so its recovery must be initiated with the owner multisig as
     * recipient or the address must be unfrozen first.
     */
    function recover(address lostAddress) external {
        address target = prepare(lostAddress);
        if (target == address(0x0)) revert NotRecovery();
        uint256 balance = balanceOf(lostAddress);
        _transfer(lostAddress, target, balance);
        emit Recovered(lostAddress, target, balance);
    }

    function prepare(address lostAddress) internal returns (address) {
        Recovery memory recovery = recoveries[lostAddress];
        if (recovery.timestamp == 0) revert RecoveryNotFound(lostAddress);
        uint256 deadline = recovery.timestamp + RECOVERY_DELAY;
        if (block.timestamp < deadline) revert RecoveryTooEarly(deadline);
        delete recoveries[lostAddress];
        return recovery.recipient;
    }

}