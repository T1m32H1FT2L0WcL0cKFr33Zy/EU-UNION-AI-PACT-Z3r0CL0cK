// SPDX-License-Identifier: Apache-2.0
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title IIdentityRegistry
 * @notice Schnittstelle für die KYC/AML-Identity Registry (Compliance Gate).
 *         In Produktion: EUDI Wallet / vLEI / ERC-3643 On-Chain Identity.
 */
interface IIdentityRegistry {
    function isVerified(address _userAddress) external view returns (bool);
    function registerIdentity(address _userAddress, bool _status) external;
}

/**
 * @title SimpleIdentityRegistry
 * @notice Einfache, owner-gesteuerte KYC-Registry für Dev-Tests.
 */
contract SimpleIdentityRegistry is IIdentityRegistry, Ownable {
    mapping(address => bool) private _verifiedIdentities;

    event IdentityUpdated(address indexed investor, bool status);

    constructor() Ownable(msg.sender) {}

    function registerIdentity(address _userAddress, bool _status)
        external
        onlyOwner
        override
    {
        _verifiedIdentities[_userAddress] = _status;
        emit IdentityUpdated(_userAddress, _status);
    }

    function isVerified(address _userAddress)
        external
        view
        override
        returns (bool)
    {
        return _verifiedIdentities[_userAddress];
    }
}

/**
 * @title RegulatedRWAToken
 * @notice ERC-3643-konformer (T-REX) regulierter RWA-Token. Erzwingt
 *         Compliance-Regeln (KYC/AML) direkt im Smart Contract vor jeder
 *         Abwicklung (Compliance Gate Pattern).
 *
 *         Production ID Stack: ISIN (ISO 6166), DTI (ISO 24165),
 *         Issuer LEI (ISO 17442).
 */
contract RegulatedRWAToken is Ownable {
    string public name;
    string public symbol;
    string public isin;
    string public dti;
    string public issuerLei;
    IIdentityRegistry public identityRegistry;

    mapping(address => uint256) private _balances;
    uint256 private _totalSupply;

    event Transfer(address indexed from, address indexed to, uint256 value);
    event ComplianceCheckPassed(address indexed from, address indexed to, uint256 value);
    event ComplianceRejected(address indexed party, string reason);

    constructor(
        string memory _name,
        string memory _symbol,
        string memory _isin,
        string memory _dti,
        string memory _issuerLei,
        address _identityRegistry
    ) Ownable(msg.sender) {
        name = _name;
        symbol = _symbol;
        isin = _isin;
        dti = _dti;
        issuerLei = _issuerLei;
        identityRegistry = IIdentityRegistry(_identityRegistry);
    }

    /**
     * @notice Mintet neue Tokens (nur Owner). Empfänger muss KYC-verifiziert sein.
     */
    function mint(address to, uint256 amount) external onlyOwner {
        require(
            identityRegistry.isVerified(to),
            "Compliance Error: Recipient is not KYC-verified"
        );
        _totalSupply += amount;
        _balances[to] += amount;
        emit Transfer(address(0), to, amount);
    }

    /**
     * @notice Transfer mit Compliance Gate: Sender UND Empfänger müssen
     *         KYC/AML-verifiziert sein, sonst atomarer Abbruch.
     */
    function transfer(address to, uint256 amount) external returns (bool) {
        if (!identityRegistry.isVerified(msg.sender)) {
            emit ComplianceRejected(msg.sender, "Sender not KYC/AML compliant");
            revert("Compliance Error: Sender not KYC/AML compliant");
        }
        if (!identityRegistry.isVerified(to)) {
            emit ComplianceRejected(to, "Receiver not KYC/AML compliant");
            revert("Compliance Error: Receiver not KYC/AML compliant");
        }
        require(_balances[msg.sender] >= amount, "Balance Error: Insufficient funds");

        _balances[msg.sender] -= amount;
        _balances[to] += amount;
        emit ComplianceCheckPassed(msg.sender, to, amount);
        emit Transfer(msg.sender, to, amount);
        return true;
    }

    function balanceOf(address account) external view returns (uint256) {
        return _balances[account];
    }

    function totalSupply() external view returns (uint256) {
        return _totalSupply;
    }
}
