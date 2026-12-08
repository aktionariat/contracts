// SPDX-License-Identifier: BUSL-1.1
// Copyright (c) 2020-2026 Aktionariat AG (aktionariat.com)

pragma solidity 0.8.39;

import "../ERC20/IERC20.sol";
import "../ERC20/IERC677Receiver.sol";

interface IOwned {
    function owner() external view returns (address);
}

interface IWrapper {
    function wrapped() external view returns (address);
    function wrap(address shareholder, uint256 amount) external;
}

/// @notice Hands shares minted to it with mintAndCall on to many recipients, for share tokens without batch mint.
contract MintDistributor is IERC677Receiver {

    error MintDistributor_NotOwner(address from);
    error MintDistributor_ArrayLengthMismatch();
    error MintDistributor_WrongWrapper(address wrapper);
    error MintDistributor_InvalidRecipient(address recipient);
    error MintDistributor_InvalidAmount();
    error MintDistributor_SumMismatch(uint256 sum, uint256 amount);
    error MintDistributor_ApprovalFailed();
    error MintDistributor_TransferFailed();
    error MintDistributor_BalanceMismatch();

    /// @notice Called by the token; data is abi.encode(wrapper or zero, recipients, amounts), amounts summing up to amount.
    function onTokenTransfer(address from, uint256 amount, bytes calldata data) external returns (bool) {
        IERC20 token = IERC20(msg.sender);
        require(from == IOwned(msg.sender).owner(), MintDistributor_NotOwner(from));
        (address wrapper, address[] memory recipients, uint256[] memory amounts) = abi.decode(data, (address, address[], uint256[]));
        require(recipients.length == amounts.length, MintDistributor_ArrayLengthMismatch());
        uint256 balanceAfter = token.balanceOf(address(this)) - amount;
        if (wrapper != address(0)) {
            require(IWrapper(wrapper).wrapped() == msg.sender, MintDistributor_WrongWrapper(wrapper));
            require(token.approve(wrapper, amount), MintDistributor_ApprovalFailed());
        }
        uint256 sum = 0;
        for (uint256 i = 0; i < recipients.length; i++) {
            address recipient = recipients[i];
            require(recipient != address(0) && recipient != address(this) && recipient != msg.sender && recipient != wrapper, MintDistributor_InvalidRecipient(recipient));
            require(amounts[i] > 0, MintDistributor_InvalidAmount());
            sum += amounts[i];
            if (wrapper == address(0)) {
                require(token.transfer(recipient, amounts[i]), MintDistributor_TransferFailed());
            } else {
                IWrapper(wrapper).wrap(recipient, amounts[i]);
            }
        }
        require(sum == amount, MintDistributor_SumMismatch(sum, amount));
        if (wrapper != address(0)) {
            require(token.approve(wrapper, 0), MintDistributor_ApprovalFailed());
        }
        require(token.balanceOf(address(this)) >= balanceAfter, MintDistributor_BalanceMismatch());
        return true;
    }

    /// @notice Sends all shares of a token held by this contract to the token's owner.
    function reclaim(IERC20 token) external {
        require(msg.sender == IOwned(address(token)).owner(), MintDistributor_NotOwner(msg.sender));
        require(token.transfer(msg.sender, token.balanceOf(address(this))), MintDistributor_TransferFailed());
    }

}
