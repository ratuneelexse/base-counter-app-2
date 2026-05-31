// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Script} from "forge-std/Script.sol";
import {TipJar} from "../src/TipJar.sol";

contract DeployTipJar is Script {
    function run() external returns (TipJar tipJar) {
        vm.startBroadcast();
        tipJar = new TipJar();
        vm.stopBroadcast();
    }
}

