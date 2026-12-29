/**
 * SPDX-License-Identifier: LicenseRef-Aktionariat
 *
 * MIT License with Automated License Fee Payments
 *
 * Copyright (c) 2022 Aktionariat AG (aktionariat.com)
 *
 * Permission is hereby granted to any person obtaining a copy of this software
 * and associated documentation files (the "Software"), to deal in the Software
 * without restriction, including without limitation the rights to use, copy,
 * modify, merge, publish, distribute, sublicense, and/or sell copies of the
 * Software, and to permit persons to whom the Software is furnished to do so,
 * subject to the following conditions:
 *
 * - The above copyright notice and this permission notice shall be included in
 *   all copies or substantial portions of the Software.
 * - All automated license fee payments integrated into this and related Software
 *   are preserved.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
pragma solidity 0.8.39;

import "../../ERC20/ERC20Flaggable.sol";
import "../../ERC20/IERC20.sol";

/// The functions we need from the share token. Available in all generations, from AKS up to today's Shares.
interface ILegacyShares is IERC20 {
    function owner() external view returns (address);
    function transferOwnership(address newOwner) external;
    function announcement(string calldata message) external;
    function burn(uint256 amount) external;
}

/// The functions we need from the draggable token.
interface ILegacyDraggable is IERC20 {
    function wrapped() external view returns (address);
    function migrate() external;
    function unwrap(uint256 amount) external;

    // Only available in versions with an oracle (since October 2021), so for example in SUNS, but not in DAKS.
    function oracle() external view returns (address);
    function setOracle(address newOracle) external;
    function migrateWithExternalApproval(address successor, uint256 additionalVotes) external;
}

/**
 * Cancels a legacy draggable token (SHA) together with the share token it wraps (BASE).
 *
 * Two generations of draggable tokens are supported:
 * - Without oracle (e.g. DAKS): the quorum is relative to the draggable tokens in circulation and must be
 *   reached with the tokens collected from the holders.
 * - With oracle (e.g. SUNS): the quorum is relative to the total number of shares, including those that are
 *   not tokenized. The oracle can report the votes of shares outside of the draggable token.
 * The current SharesUnderAgreement does not need this contract, see proposeCancellation there.
 *
 * 1. Deploy this contract. The owner of the share token at that time is the issuer. If the share token gets a
 *    new owner before the cancellation, deploy again.
 * 2. Holders approve this contract to take their draggable tokens. They should not transfer their tokens to it,
 *    as it can neither return them nor vote with them.
 * 3. If the tokens have an allowlist, the issuer ensures that this contract can receive both of them.
 * 4. To make an announcement, the issuer transfers the ownership of the share token to this contract.
 *    To count external votes, the oracle of the draggable token calls setOracle with this contract, thereby
 *    entrusting the issuer with reporting these votes.
 * 5. The issuer calls cancelOldTokens. Either everything succeeds, or everything is reverted and the holders keep
 *    their tokens. On success, ownership and oracle are returned.
 *
 * If anything goes wrong, the issuer can get the roles back at any time with returnOwnership and returnOracle.
 *
 * Afterwards, all share tokens held by the draggable token are burned and the remaining draggable tokens wrap
 * this token, which does not represent anything.
 */
contract ERC20Cancelled is ERC20Flaggable {

    ILegacyDraggable public immutable SHA;
    ILegacyShares public immutable BASE;
    address public immutable successor;

    address public immutable issuer; // the owner of the share token
    address public immutable originalOracle; // the oracle of the draggable token, zero if it does not have one

    event Cancellation(address token, address base, address successor);

    error ERC20Cancelled_TransferFailed(address holder);

    constructor(address shaToken, address successor_) ERC20Flaggable(0) {
        SHA = ILegacyDraggable(shaToken);
        successor = successor_;
        BASE = ILegacyShares(SHA.wrapped());
        issuer = BASE.owner();
        originalOracle = _currentOracle();
    }

    function name() external view returns (string memory) {
        return string(abi.encodePacked("Cancelled ", BASE.name()));
    }

    function symbol() external view returns (string memory) {
        return string(abi.encodePacked("C", BASE.symbol()));
    }

    /**
     * Collects the draggable tokens of the given holders, uses their majority to migrate the draggable token to
     * this contract, and burns all share tokens released by that.
     *
     * Takes as much as each holder has approved, up to their balance. A holder who revokes the approval is
     * thus skipped and only matters if the quorum is missed without them, in which case the migration reverts.
     * It also reverts while there is a pending acquisition offer.
     *
     * @param holders The holders to collect draggable tokens from.
     * @param externalVotes Votes in favor from shares not represented by draggable tokens. If not zero, this
     *        contract must be the oracle of the draggable token.
     * @param message The announcement to make on the share token. If not empty, this contract must be its owner.
     */
    function cancelOldTokens(address[] calldata holders, uint256 externalVotes, string calldata message) external {
        _checkSender(issuer);
        for (uint256 i = 0; i < holders.length; i++) {
            _collect(holders[i]);
        }

        // One cancelled token per draggable token, so they can be unwrapped 1:1 after the migration.
        _mint(address(SHA), SHA.totalSupply());
        if (externalVotes > 0) {
            SHA.migrateWithExternalApproval(address(this), externalVotes);
        } else {
            SHA.migrate();
        }
        emit Cancellation(address(SHA), address(BASE), successor);

        // Burn the collected tokens, leaving only those of the minority.
        uint256 collected = SHA.balanceOf(address(this));
        SHA.unwrap(collected);
        _burn(address(this), collected);

        BASE.burn(BASE.balanceOf(address(this)));

        if (bytes(message).length > 0) {
            BASE.announcement(message);
        }
        if (BASE.owner() == address(this)) {
            BASE.transferOwnership(issuer);
        }
        if (_currentOracle() == address(this)) {
            SHA.setOracle(originalOracle);
        }
    }

    /**
     * Returns the ownership of the share token to the issuer, before or after the cancellation.
     * Does not depend on the draggable token or on the state of the cancellation.
     */
    function returnOwnership() external {
        _checkSender(issuer);
        BASE.transferOwnership(issuer);
    }

    /**
     * Returns the oracle role of the draggable token to the original oracle, before or after the cancellation.
     */
    function returnOracle() external {
        _checkSender(issuer);
        SHA.setOracle(originalOracle);
    }

    /**
     * Allows holders to dispose of their cancelled tokens. Also called by the draggable token when burning.
     */
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }

    function _currentOracle() internal view returns (address) {
        try SHA.oracle() returns (address oracle) {
            return oracle;
        } catch {
            return address(0); // version without oracle
        }
    }

    function _collect(address holder) internal {
        uint256 balance = SHA.balanceOf(holder);
        uint256 approved = SHA.allowance(holder, address(this));
        uint256 amount = approved < balance ? approved : balance;
        if (amount > 0) {
            require(SHA.transferFrom(holder, address(this), amount), ERC20Cancelled_TransferFailed(holder));
        }
    }

    // solhint-disable-next-line no-empty-blocks
    function _beforeTokenTransfer(address from, address to, uint256 amount) internal override {
    }
}
