const User = require('../models/user');
const Submission = require('../models/submission');
const Problem = require('../models/problem');

const getUserProfile = async (req, res) => {
    try {
        const userId = req.result._id;
        const { year } = req.query; // Get year from query params

        // 1. Fetch User Basic Info - INCLUDING NEW FIELDS
        const user = await User.findById(userId)
            .select('firstName lastName emailId createdAt problemSolved profilePicture profilePicturePublicId username bio socialLinks')
            .populate('problemSolved', '_id difficulty tags');

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        // 2. Calculate Rank
        const allUsers = await User.find({}).select('problemSolved');
        const userScores = allUsers.map(u => ({
            id: u._id.toString(),
            solvedCount: u.problemSolved.length
        }));
        userScores.sort((a, b) => b.solvedCount - a.solvedCount);
        const userRank = userScores.findIndex(score => score.id === userId.toString()) + 1;

        // 3. Fetch Submissions
        const submissions = await Submission.find({ userId })
            .populate('problemId', 'title difficulty tags')
            .sort({ createdAt: -1 });

        const acceptedSubmissions = submissions.filter(sub => sub.status === 'accepted');

        // 4. Process Submissions for Activity Chart
        const activityData = {};
        const now = new Date();
        const todayUTC = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
        
        for (let i = 29; i >= 0; i--) {
            const d = new Date(todayUTC);
            d.setUTCDate(todayUTC.getUTCDate() - i);
            const dateKey = d.toISOString().split('T')[0];
            activityData[dateKey] = { easy: 0, medium: 0, hard: 0, total: 0 };
        }

        acceptedSubmissions.forEach(sub => {
            const submissionDate = new Date(sub.createdAt);
            const submissionDateUTC = new Date(Date.UTC(
                submissionDate.getUTCFullYear(),
                submissionDate.getUTCMonth(),
                submissionDate.getUTCDate()
            ));
            const dateKey = submissionDateUTC.toISOString().split('T')[0];

            if (activityData[dateKey] && sub.problemId) {
                const difficulty = sub.problemId.difficulty.toLowerCase();
                if (activityData[dateKey][difficulty] !== undefined) {
                    activityData[dateKey][difficulty]++;
                    activityData[dateKey].total++;
                }
            }
        });

        const activityChartData = Object.keys(activityData)
            .sort((a, b) => new Date(a) - new Date(b))
            .map(date => ({
                date: new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', { 
                    month: 'short', 
                    day: 'numeric',
                    timeZone: 'UTC'
                }),
                easy: activityData[date].easy,
                medium: activityData[date].medium,
                hard: activityData[date].hard,
                total: activityData[date].total
            }));

        // 5. Calculate Streaks
        let currentStreak = 0;
        let longestStreak = 0;

        if (acceptedSubmissions.length > 0) {
            const uniqueDates = [...new Set(acceptedSubmissions.map(sub => {
                const date = new Date(sub.createdAt);
                return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate())).toISOString().split('T')[0];
            }))].sort();

            let tempLongestStreak = 1;
            let tempCurrentStreak = 1;
            
            for (let i = 1; i < uniqueDates.length; i++) {
                const prevDate = new Date(uniqueDates[i - 1]);
                const currDate = new Date(uniqueDates[i]);
                const diffTime = currDate.getTime() - prevDate.getTime();
                const diffDays = diffTime / (1000 * 60 * 60 * 24);

                if (diffDays === 1) {
                    tempCurrentStreak++;
                } else {
                    tempLongestStreak = Math.max(tempLongestStreak, tempCurrentStreak);
                    tempCurrentStreak = 1;
                }
            }
            longestStreak = Math.max(tempLongestStreak, tempCurrentStreak);

            const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
            let checkDate = new Date(today);
            let consecutiveDays = 0;
            let foundToday = false;

            for (let i = uniqueDates.length - 1; i >= 0; i--) {
                const subDate = new Date(uniqueDates[i]);
                if (subDate.getTime() === checkDate.getTime()) {
                    consecutiveDays++;
                    checkDate.setUTCDate(checkDate.getUTCDate() - 1);
                    if (subDate.getTime() === today.getTime()) foundToday = true;
                } else if (subDate.getTime() < checkDate.getTime()) {
                    break;
                }
            }
            if (foundToday || consecutiveDays > 0) currentStreak = consecutiveDays;
        }

        // 6. Problems Solved by Difficulty
        const solvedProblems = user.problemSolved;
        const difficultyCounts = { easy: 0, medium: 0, hard: 0 };
        const tagCounts = {};
        solvedProblems.forEach(p => {
            if (p.difficulty) {
                difficultyCounts[p.difficulty.toLowerCase()]++;
            }
            if (p.tags && Array.isArray(p.tags)) {
                p.tags.forEach(tag => {
                    const lowerTag = tag.toLowerCase();
                    tagCounts[lowerTag] = (tagCounts[lowerTag] || 0) + 1;
                });
            }
        });
        const totalProblemsSolved = solvedProblems.length;

        // 7. Calendar Heatmap
        const submissionsByDate = {};
        const currentYear = year ? parseInt(year) : now.getUTCFullYear();
        
        acceptedSubmissions.forEach(sub => {
            const submissionDate = new Date(sub.createdAt);
            const submissionYear = submissionDate.getUTCFullYear();
            if (submissionYear === currentYear) {
                const dateKey = new Date(Date.UTC(
                    submissionDate.getUTCFullYear(),
                    submissionDate.getUTCMonth(),
                    submissionDate.getUTCDate()
                )).toISOString().split('T')[0];
                submissionsByDate[dateKey] = (submissionsByDate[dateKey] || 0) + 1;
            }
        });

        const calendarHeatmapData = {};
        const yearStart = new Date(Date.UTC(currentYear, 0, 1));
        const yearEnd = new Date(Date.UTC(currentYear, 11, 31));
        let currentDateForHeatmap = new Date(yearStart);
        while (currentDateForHeatmap <= yearEnd) {
            const dateKey = currentDateForHeatmap.toISOString().split('T')[0];
            calendarHeatmapData[dateKey] = submissionsByDate[dateKey] || 0;
            currentDateForHeatmap.setUTCDate(currentDateForHeatmap.getUTCDate() + 1);
        }

        // 8. Available Years
        const availableYears = await Submission.aggregate([
            { $match: { userId: userId } },
            { $group: { _id: { year: { $year: "$createdAt" } } } },
            { $sort: { "_id.year": -1 } }
        ]);
        const submissionYears = availableYears.map(item => item._id.year);

        // 9. Language Distribution
        const languageDistribution = {};
        submissions.forEach(sub => {
            if (sub.language) {
                const lang = sub.language.toLowerCase();
                languageDistribution[lang] = (languageDistribution[lang] || 0) + 1;
            }
        });

        // 10. Status Distribution
        const statusDistribution = { accepted: 0, rejected: 0, pending: 0, total: submissions.length };
        submissions.forEach(sub => {
            const status = sub.status.toLowerCase();
            if (status === 'accepted') statusDistribution.accepted++;
            else if (status === 'pending') statusDistribution.pending++;
            else statusDistribution.rejected++;
        });

        // 11. Recent Submissions
        const recentSubmissionTableData = submissions.slice(0, 10).map(sub => ({
            problemTitle: sub.problemId ? sub.problemId.title : 'N/A',
            status: sub.status,
            language: sub.language,
            runtime: sub.runtime ? `${sub.runtime.toFixed(2)} ms` : 'N/A',
            memory: sub.memory ? `${sub.memory.toFixed(2)} KB` : 'N/A',
            date: new Date(sub.createdAt).toLocaleString(),
        }));

        // 12. ACHIEVEMENTS
        const achievements = [
            { id: 1, name: 'First Solve', description: 'Solved your first problem!', earned: totalProblemsSolved >= 1 },
            { id: 2, name: 'Streak Starter', description: 'Achieved a 3-day streak', earned: longestStreak >= 3 },
            { id: 3, name: 'Easy Rider', description: 'Solved 10 Easy problems', earned: difficultyCounts.easy >= 10 },
            { id: 4, name: 'Medium Master', description: 'Solved 20 Medium problems', earned: difficultyCounts.medium >= 20 },
            { id: 5, name: 'Hard Hitter', description: 'Solved 5 Hard problems', earned: difficultyCounts.hard >= 5 },
            { id: 6, name: 'Master Coder', description: 'Solved 100 problems', earned: totalProblemsSolved >= 100 },
            { id: 7, name: 'Consistent Coder', description: '7-day streak', earned: longestStreak >= 7 },
            { id: 8, name: 'Dedicated Developer', description: '30-day streak', earned: longestStreak >= 30 },
        ];

        // 13. GET GLOBAL PROBLEM COUNTS FROM DB
        const globalProblemCounts = await Problem.aggregate([
            {
                $group: {
                    _id: { $toLower: "$difficulty" }, // Group by difficulty (easy, medium, hard)
                    count: { $sum: 1 }               // Count how many exist
                }
            }
        ]);

        // Default object in case DB is empty
        const totalGlobalQuestions = { easy: 0, medium: 0, hard: 0 };
        
        // Fill the object with real counts from DB
        globalProblemCounts.forEach(item => {
            if (item._id === 'easy') totalGlobalQuestions.easy = item.count;
            if (item._id === 'medium') totalGlobalQuestions.medium = item.count;
            if (item._id === 'hard') totalGlobalQuestions.hard = item.count;
        });

        // 14. Calculate Acceptance Rate
        const acceptanceRate = submissions.length > 0 
            ? Math.round((statusDistribution.accepted / submissions.length) * 100) 
            : 0;
   console.log(user.username);
        // SEND RESPONSE - INCLUDING ALL NEW FIELDS
        res.status(200).json({
            user: {
                firstName: user.firstName,
                lastName: user.lastName,
                emailId: user.emailId,
                joinDate: user.createdAt,
                profilePicture: user.profilePicture,
                profilePicturePublicId: user.profilePicturePublicId,
                // NEW FIELDS ADDED HERE
                username: user.username,
             
                bio: user.bio,
                socialLinks: user.socialLinks || {
                    github: '',
                    linkedin: '', 
                    website: ''
                }
            },
            rank: userRank,
            currentStreak: currentStreak,
            longestStreak: longestStreak,
            problemSolvedCounts: difficultyCounts,
            totalGlobalQuestions: totalGlobalQuestions,
            totalProblemsSolved: totalProblemsSolved,
            problemSolvedByTags: tagCounts,
            recentActivity: activityChartData,
            calendarHeatmapData: calendarHeatmapData,
            calendarYear: currentYear,
            availableYears: submissionYears,
            recentSubmissionTable: recentSubmissionTableData,
            languageDistribution: Object.entries(languageDistribution).map(([name, value]) => ({ name, value })),
            statusDistribution: Object.entries(statusDistribution).map(([name, value]) => ({ name, value })),
            achievements: achievements,
            acceptanceRate: acceptanceRate, // NEW: Added acceptance rate
        });

    } catch (err) {
        console.error('Error fetching user profile:', err);
        res.status(500).json({ message: 'Internal Server Error', error: err.message });
    }
};

module.exports = { getUserProfile };