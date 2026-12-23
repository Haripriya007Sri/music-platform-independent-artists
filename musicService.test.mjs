import test from "node:test";
import assert from "node:assert/strict";
import {
  INITIAL_SONGS,
  addUploadedSong,
  filterSongs,
  registerAccount,
  removeSong,
  toggleSongInList,
} from "./src/musicService.js";

test("filterSongs filters by search query and genre", () => {
  const byGenre = filterSongs(INITIAL_SONGS, { genre: "Lo-Fi" });
  assert.equal(byGenre.length, 1);
  assert.equal(byGenre[0].title, "Rainy Window Lo-Fi");

  const bySearch = filterSongs(INITIAL_SONGS, { search: "maya" });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].artistName, "Maya Lin");
});

test("toggleSongInList adds and removes song IDs for favourites/playlist", () => {
  const added = toggleSongInList(["SNG-101"], "SNG-102");
  assert.deepEqual(added, ["SNG-101", "SNG-102"]);
  const removed = toggleSongInList(added, "SNG-101");
  assert.deepEqual(removed, ["SNG-102"]);
});

test("registerAccount creates user or artist and prevents duplicate emails", () => {
  const { accounts, account } = registerAccount([], {
    name: "Aria Vance",
    email: "Aria@Indie.io",
    password: "secret",
    role: "artist",
    genre: "Jazz",
    bio: "Saxophonist",
  });
  assert.equal(accounts.length, 1);
  assert.equal(account.role, "artist");
  assert.throws(() =>
    registerAccount(accounts, { name: "Dup", email: "aria@indie.io", password: "123" })
  );
});

test("addUploadedSong and removeSong enforce artist ownership", () => {
  const withNew = addUploadedSong(INITIAL_SONGS, {
    title: "Solar Drift",
    artistId: "ART-99",
    artistName: "Aria Vance",
    genre: "Jazz",
  });
  assert.equal(withNew.length, INITIAL_SONGS.length + 1);
  assert.equal(withNew[0].title, "Solar Drift");

  // Wrong artist cannot delete
  const afterWrongDelete = removeSong(withNew, withNew[0].id, "ART-01");
  assert.equal(afterWrongDelete.length, withNew.length);

  // Owning artist can delete
  const afterOwnerDelete = removeSong(withNew, withNew[0].id, "ART-99");
  assert.equal(afterOwnerDelete.length, INITIAL_SONGS.length);
});
