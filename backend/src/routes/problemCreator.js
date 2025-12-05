const express = require('express');
const problemRouter =  express.Router();
const adminMiddleware = require("../middleware/adminMiddleware");
const {createProblem,updateProblem,deleteProblem,getProblemById,getAllProblem,solvedAllProblembyUser,submittedProblem,likeProblem, removeLike, getProblemsByCompany,getUserSubmissions,getUserProblemLists,getLeaderboard} = require("../controllers/userProblem");
const userMiddleware = require("../middleware/userMiddleware");


// Create
problemRouter.post("/create",adminMiddleware ,createProblem);
problemRouter.put("/update/:id",adminMiddleware, updateProblem);
problemRouter.delete("/delete/:id",adminMiddleware, deleteProblem);


problemRouter.get("/problemById/:id",userMiddleware,getProblemById);
problemRouter.get("/getAllProblem",userMiddleware, getAllProblem);
problemRouter.get("/problemSolvedByUser",userMiddleware, solvedAllProblembyUser);
problemRouter.get("/submittedProblem/:pid",userMiddleware,submittedProblem);
problemRouter.get("/my-submissions",userMiddleware,getUserSubmissions)

problemRouter.get('/problemsByCompany/:company', userMiddleware,getProblemsByCompany);
problemRouter.post('/like/:problemId',userMiddleware, likeProblem);
problemRouter.delete('/like/:problemId',userMiddleware, removeLike);

problemRouter.get("/user/lists", userMiddleware, getUserProblemLists);
problemRouter.get('/leaderboard', getLeaderboard);

module.exports = problemRouter;

// fetch
// update
// delete 
