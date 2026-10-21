

import express from "express";

const router = express.Router();


router.get("/", (req, res) => {
  res.json({ message: "Welcome to the Movies API!" });
});



export default router;


// AUTh -signup , signin, signout, forgot password, reset password, update password
// API - get all movies, get movie by id, create movie, update movie, delete movie
// User - create user, update user, delete user
// WATCHLIST - add movie to watchlist, remove movie from watchlist
// RECENTLY WATCHED - add movie to recently watched, remove movie from recently watched
