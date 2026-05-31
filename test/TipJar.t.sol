// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Test} from "forge-std/Test.sol";
import {TipJar} from "../src/TipJar.sol";

contract TipJarTest is Test {
    TipJar private tipJar;
    address private tipper = address(0xBEEF);

    function setUp() public {
        tipJar = new TipJar();
        vm.deal(tipper, 1 ether);
    }

    function testTipIncreasesTotalTips() public {
        vm.prank(tipper);
        tipJar.tip{value: 0.1 ether}("thanks");

        assertEq(tipJar.totalTips(), 0.1 ether);
        assertEq(address(tipJar).balance, 0.1 ether);
    }

    function testRejectsEmptyTips() public {
        vm.expectRevert("TipJar: empty tip");
        tipJar.tip("empty");
    }

    function testOnlyOwnerCanWithdraw() public {
        vm.prank(tipper);
        tipJar.tip{value: 0.1 ether}("thanks");

        vm.prank(tipper);
        vm.expectRevert("TipJar: not owner");
        tipJar.withdraw();
    }
}

