const { getLanguageById, submitBatch, submitToken } = require("../utils/problemUtility");
const Problem = require("../models/problem");
const User = require("../models/user");
const Submission = require("../models/submission");
const SolutionVideo = require("../models/solutionVideo");
const Like = require("../models/like");

const createProblem = async (req, res) => {
  const { title, description, difficulty, tags, companies, constraints, hints,
    visibleTestCases, hiddenTestCases, startCode,
    referenceSolution, problemCreator
  } = req.body;

  try {
    for (const { language, completeCode } of referenceSolution) {
      const languageId = getLanguageById(language);
      const submissions = visibleTestCases.map((testcase) => ({
        source_code: completeCode,
        language_id: languageId,
        stdin: testcase.input,
        expected_output: testcase.output
      }));
      const submitResult = await submitBatch(submissions);
      const resultToken = submitResult.map((value) => value.token);
      const testResult = await submitToken(resultToken);
      
      console.log(testResult)
      for (const test of testResult) {
        if (test.status_id != 3) {
          return res.status(400).send("Error Occured in test case validation");
        }
      }
    }

    const userProblem = await Problem.create({
      ...req.body,
      problemCreator: req.result._id
    });
    res.status(201).send("Problem Saved Successfully");
  } catch (err) {
    res.status(400).send("Error: " + err);
  }
};

const updateProblem = async (req, res) => {
  const { id } = req.params;
  const { title, description, difficulty, tags, companies, constraints, hints,
    visibleTestCases, hiddenTestCases, startCode,
    referenceSolution, problemCreator
  } = req.body;

  try {
    if (!id) {
      return res.status(400).send("Missing ID Field");
    }
    const DsaProblem = await Problem.findById(id);
    if (!DsaProblem) {
      return res.status(404).send("ID is not present in server");
    }

    for (const { language, completeCode } of referenceSolution) {
      const languageId = getLanguageById(language);
      const submissions = visibleTestCases.map((testcase) => ({
        source_code: completeCode,
        language_id: languageId,
        stdin: testcase.input,
        expected_output: testcase.output
      }));
      const submitResult = await submitBatch(submissions);
      const resultToken = submitResult.map((value) => value.token);
      const testResult = await submitToken(resultToken);
      
      for (const test of testResult) {
        if (test.status_id != 3) {
          return res.status(400).send("Error Occured in test case validation");
        }
      }
    }

    const newProblem = await Problem.findByIdAndUpdate(id, { ...req.body }, { runValidators: true, new: true });
    res.status(200).send(newProblem);
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const deleteProblem = async (req, res) => {
  const { id } = req.params;
  try {
    if (!id)
      return res.status(400).send("ID is Missing");
    const deletedProblem = await Problem.findByIdAndDelete(id);
    if (!deletedProblem)
      return res.status(404).send("Problem is Missing");
    res.status(200).send("Successfully Deleted");
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const getProblemById = async (req, res) => {
  const { id } = req.params;
  try {
    if (!id)
      return res.status(400).send("ID is Missing");
    
    const getProblem = await Problem.findById(id).select('_id title description difficulty tags companies constraints hints likes dislikes acceptanceRate visibleTestCases hi startCode referenceSolution  hiddenTestCases');
    
    if (!getProblem)
      return res.status(404).send("Problem is Missing");

    // Get user's like status
    let userLikeStatus = null;
    if (req.result && req.result._id) {
      const userLike = await Like.findOne({ 
        userId: req.result._id, 
        problemId: id 
      });
      userLikeStatus = userLike ? userLike.type : null;
    }

    const videos = await SolutionVideo.findOne({ problemId: id });
    
    const responseData = {
      ...getProblem.toObject(),
      userLikeStatus
    };

    if (videos) {
      responseData.secureUrl = videos.secureUrl;
      responseData.thumbnailUrl = videos.thumbnailUrl;
      responseData.duration = videos.duration;
    }

    res.status(200).send(responseData);
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const getAllProblem = async (req, res) => {
  try {
    const getProblem = await Problem.find({}).select('_id title difficulty tags companies likes dislikes acceptanceRate');
    if (getProblem.length == 0)
      return res.status(404).send("Problem is Missing");
    res.status(200).send(getProblem);
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const solvedAllProblembyUser = async (req, res) => {
  try {
    const userId = req.result._id;
    const user = await User.findById(userId).populate({
      path: "problemSolved",
      select: "_id title difficulty tags"
    });
    res.status(200).send(user.problemSolved);
  } catch (err) {
    res.status(500).send("Server Error");
  }
};

const submittedProblem = async (req, res) => {
  try {
    const userId = req.result._id;
    const problemId = req.params.pid;
    const ans = await Submission.find({ userId, problemId });
    if (ans.length === 0) {
      return res.status(200).send([]);
    }
    res.status(200).send(ans);
  } catch (err) {
    res.status(500).send("Internal Server Error");
  }
};

const likeProblem = async (req, res) => {
  try {
 
    const { problemId } = req.params;
    const userId = req.result._id;
    const { type } = req.body; // 'like' or 'dislike'

   
    if (!['like', 'dislike'].includes(type)) {
      return res.status(400).send("Invalid like type");
    }

    // Remove any existing like/dislike
    await Like.findOneAndDelete({ userId, problemId });

    // Add new like/dislike
    await Like.create({ userId, problemId, type });

    // Update problem counts
    const likesCount = await Like.countDocuments({ problemId, type: 'like' });
    const dislikesCount = await Like.countDocuments({ problemId, type: 'dislike' });

    await Problem.findByIdAndUpdate(problemId, {
      likes: likesCount,
      dislikes: dislikesCount
    });

    // Update user's liked/disliked problems
    if (type === 'like') {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { likedProblems: problemId },
        $pull: { dislikedProblems: problemId }
      });
    } else {
      await User.findByIdAndUpdate(userId, {
        $addToSet: { dislikedProblems: problemId },
        $pull: { likedProblems: problemId }
      });
    }

    res.status(200).json({
      likes: likesCount,
      dislikes: dislikesCount,
      userLikeStatus: type
    });
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const removeLike = async (req, res) => {
  try {
    const { problemId } = req.params;
    const userId = req.result._id;

    const existingLike = await Like.findOneAndDelete({ userId, problemId });

    if (existingLike) {
      // Update problem counts
      const likesCount = await Like.countDocuments({ problemId, type: 'like' });
      const dislikesCount = await Like.countDocuments({ problemId, type: 'dislike' });

      await Problem.findByIdAndUpdate(problemId, {
        likes: likesCount,
        dislikes: dislikesCount
      });

      // Update user's arrays
      await User.findByIdAndUpdate(userId, {
        $pull: { 
          likedProblems: problemId, 
          dislikedProblems: problemId 
        }
      });
    }

    res.status(200).json({
      likes: await Like.countDocuments({ problemId, type: 'like' }),
      dislikes: await Like.countDocuments({ problemId, type: 'dislike' }),
      userLikeStatus: null
    });
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};

const getProblemsByCompany = async (req, res) => {
  try {
    const { company } = req.params;
    const problems = await Problem.find({ companies: company })
      .select('_id title difficulty tags companies likes dislikes acceptanceRate');
    
    res.status(200).send(problems);
  } catch (err) {
    res.status(500).send("Error: " + err);
  }
};
const getUserSubmissions = async (req, res) => {
  try {
   

    const userId = req.result._id;

    const submissions = await Submission.find({ userId })
      .populate('problemId', 'title')
      .sort({ createdAt: -1 });

    const formattedSubmissions = submissions.map(sub => ({
      _id: sub._id,
      problemId: sub.problemId?._id || 'unknown',
      problemTitle: sub.problemId?.title || 'Unknown Problem',
      status: sub.status || 'Pending',
      language: sub.language || 'Unknown',
      runtime: sub.runtime || 'N/A',
      memory: sub.memory || 'N/A',
      date: sub.createdAt 
        ? new Date(sub.createdAt).toLocaleString('en-IN', { 
            day: '2-digit', month: '2-digit', year: 'numeric', 
            hour: '2-digit', minute: '2-digit', hour12: true 
          }) 
        : 'Unknown'
    }));

    res.status(200).json({
      success: true,
      data: formattedSubmissions,
      count: formattedSubmissions.length,
      message: formattedSubmissions.length > 0 
        ? `Found ${formattedSubmissions.length} submissions`
        : 'No submissions found'
    });

  } catch (err) {
    console.error("Error fetching user submissions:", err);
    res.status(500).json({
      success: false,
      data: [],
      count: 0,
      message: "Internal Server Error: " + err.message
    });
  }
};

const getUserProblemLists = async (req, res) => {
  try {
    const userId = req.result._id;

    // 1. Fetch User with Solved, Liked, and Disliked populated
    const user = await User.findById(userId)
      .populate({
        path: 'problemSolved',
        select: '_id title difficulty tags '
      })
      .populate({
        path: 'likedProblems',
        select: '_id title difficulty tags '
      })
      .populate({
        path: 'dislikedProblems',
        select: '_id title difficulty tags '
      });

    if (!user) {
      return res.status(404).send("User not found");
    }

    // 2. Calculate "Attempted" (Submitted but NOT in problemSolved)
    // Get all unique problem IDs from user's submissions
    const userSubmissions = await Submission.distinct('problemId', { userId: userId });
    
    // Convert solved objects to array of strings for comparison
    const solvedIds = user.problemSolved.map(p => p._id.toString());
    
    // Filter submissions: Keep only those NOT in solvedIds
    const attemptedIds = userSubmissions.filter(subId => 
      subId && !solvedIds.includes(subId.toString())
    );

    // Fetch details for attempted problems
    const attemptedProblems = await Problem.find({
      _id: { $in: attemptedIds }
    }).select('_id title difficulty tags ');

    // 3. Send Response
    res.status(200).json({
      solved: user.problemSolved,
      liked: user.likedProblems,
      disliked: user.dislikedProblems,
      attempted: attemptedProblems,
      counts: {
        solved: user.problemSolved.length,
        liked: user.likedProblems.length,
        disliked: user.dislikedProblems.length,
        attempted: attemptedProblems.length
      }
    });

  } catch (err) {
    console.error(err);
    res.status(500).send("Error fetching user lists: " + err.message);
  }
};



const getLeaderboard = async (req, res) => {
  try {
    const leaderboard = await User.aggregate([
      {
        $match: {
          role: 'user', // Exclude admins
          problemSolved: { $exists: true, $ne: [] } // Only include users who solved something
        }
      },
      {
        // Join with the 'problems' collection to get difficulty details
        $lookup: {
          from: 'problems', // IMPORTANT: Ensure this matches your MongoDB collection name (usually lowercase plural)
          localField: 'problemSolved',
          foreignField: '_id',
          as: 'solvedDetails',
          pipeline: [
            { $project: { difficulty: 1 } } // We only need the difficulty field
          ]
        }
      },
      {
        // Calculate the Score
        $addFields: {
          totalScore: {
            $reduce: {
              input: "$solvedDetails",
              initialValue: 0,
              in: {
                $add: [
                  "$$value",
                  {
                    $switch: {
                      branches: [
                        { case: { $eq: [{ $toLower: "$$this.difficulty" }, "easy"] }, then: 1 },
                        { case: { $eq: [{ $toLower: "$$this.difficulty" }, "medium"] }, then: 3 },
                        { case: { $eq: [{ $toLower: "$$this.difficulty" }, "hard"] }, then: 5 },
                        // Handle 'c++' or specific language difficulties if your schema is different, 
                        // but usually difficulty is easy/medium/hard
                      ],
                      default: 0
                    }
                  }
                ]
              }
            }
          },
          solvedCount: { $size: "$problemSolved" }
        }
      },
      {
        // Clean up the output (remove heavy arrays and private info)
        $project: {
          firstName: 1,
          lastName: 1,
          username: 1,
          profilePicture: 1,
          totalScore: 1,
          solvedCount: 1
        }
      },
      {
        $sort: {
          totalScore: -1, // Sort by Score first
          solvedCount: -1, // If scores are equal, person with MORE problems (or less, your choice) wins
          updatedAt: 1     // Tie-breaker
        }
      },
      {
        $limit: 50 // Top 50
      }
    ]);

    res.status(200).json(leaderboard);
  } catch (err) {
    console.error("Leaderboard Error:", err);
    res.status(500).send("Internal Server Error");
  }
};


module.exports = {
  createProblem, updateProblem, deleteProblem, getProblemById,
  getAllProblem, solvedAllProblembyUser, submittedProblem,
  likeProblem, removeLike, getProblemsByCompany,
  getUserSubmissions,getUserProblemLists,getLeaderboard
};