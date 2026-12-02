import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MatchVisibility } from '../src/lib/match-visibility.ts';

test('shows on the first HUD hit and waits for two consecutive misses to hide', () => {
  const match = new MatchVisibility();
  assert.equal(match.observe(false), false);
  assert.equal(match.observe(true), true);
  assert.equal(match.observe(false), true);
  assert.equal(match.observe(true), true);
  assert.equal(match.observe(false), true);
  assert.equal(match.observe(false), false);
});

test('manual hiding survives fresh observations and a focus interruption', () => {
  const match = new MatchVisibility();
  match.observe(true);
  assert.equal(match.toggle(true), false);
  assert.equal(match.observe(true), false);
  assert.equal(match.observe(false), false);
  match.loseFocus();
  assert.equal(match.observe(false), false);
  assert.equal(match.inMatch, true);
  assert.equal(match.observe(true), false);
  assert.equal(match.toggle(true), true);
});

test('a confirmed exit clears a manual hide for the next match', () => {
  const match = new MatchVisibility();
  assert.equal(match.toggle(true), false);
  assert.equal(match.observe(true), true);
  match.toggle(true);
  match.observe(false);
  match.observe(false);
  assert.equal(match.observe(true), true);
});

test('returning to the foreground waits for a fresh HUD hit before showing', () => {
  const match = new MatchVisibility();
  assert.equal(match.observe(true), true);
  match.loseFocus();
  assert.equal(match.observe(false), false);
  assert.equal(match.observe(true), true);
});
