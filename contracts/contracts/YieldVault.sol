// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/interfaces/IERC4626.sol";
import "@openzeppelin/contracts/utils/cryptography/EIP712.sol";
import "@openzeppelin/contracts/utils/cryptography/ECDSA.sol";

contract YieldVault is EIP712 {
    using ECDSA for bytes32;

    IERC20 public usdcToken;
    IERC4626 public yieldPool;

    mapping(address => uint256) public developerBalances; // Total shares owned by developer
    mapping(bytes32 => bool) public processedNonces;

    event PaymentSettled(address indexed user, address indexed developer, uint256 amount, uint256 nonce, bytes32 txHash);
    event Withdrawal(address indexed developer, uint256 assets);

    bytes32 private constant PAYMENT_TYPEHASH = keccak256("Payment(address developer,uint256 amount,uint256 nonce)");

    constructor(address _usdcToken, address _yieldPool) EIP712("Nexus402", "1") {
        usdcToken = IERC20(_usdcToken);
        yieldPool = IERC4626(_yieldPool);
        
        // Approve yield pool to pull USDC from this vault for deposits
        usdcToken.approve(_yieldPool, type(uint256).max);
    }

    function settlePayment(
        address user,
        address developer,
        uint256 amount,
        uint256 nonce,
        bytes calldata signature
    ) external {
        // 1. Replay protection
        bytes32 nonceHash = keccak256(abi.encodePacked(user, nonce));
        require(!processedNonces[nonceHash], "Nonce already used");
        processedNonces[nonceHash] = true;

        // 2. Verify signature
        bytes32 structHash = keccak256(abi.encode(PAYMENT_TYPEHASH, developer, amount, nonce));
        bytes32 hash = _hashTypedDataV4(structHash);
        
        address signer = hash.recover(signature);
        require(signer == user, "Invalid signature");

        // 3. Transfer USDC from user to this contract
        require(usdcToken.transferFrom(user, address(this), amount), "USDC transfer failed");

        // 4. Deposit into Yield Pool and get shares
        uint256 sharesReceived = yieldPool.deposit(amount, address(this));

        // 5. Update developer balance (in shares)
        developerBalances[developer] += sharesReceived;

        // Note: msg.sender is the relayer.
        // We emit a mock txHash (in reality this is just the event emission, 
        // the real txHash is obtained off-chain by the SDK).
        emit PaymentSettled(user, developer, amount, nonce, keccak256(abi.encodePacked(block.timestamp, msg.sender, nonce)));
    }

    function withdrawEarnings() external {
        uint256 shares = developerBalances[msg.sender];
        require(shares > 0, "No earnings to withdraw");

        developerBalances[msg.sender] = 0;
        
        // Redeem shares for USDC and send directly to the developer (msg.sender)
        uint256 assetsWithdrawn = yieldPool.redeem(shares, msg.sender, address(this));

        emit Withdrawal(msg.sender, assetsWithdrawn);
    }
}
