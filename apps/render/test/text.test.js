import test from "node:test";
import assert from "node:assert/strict";
import {wrapText} from "../src/render.js";
test("wrapText splits on ordinary whitespace and emits real line breaks",()=>{assert.equal(wrapText("alpha beta gamma",10),"alpha beta\ngamma")});
test("wrapText preserves a single short line",()=>{assert.equal(wrapText("short caption",40),"short caption")});
