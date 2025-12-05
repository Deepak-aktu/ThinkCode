const mongoose = require('mongoose');
const {Schema} = mongoose;

const problemSchema = new Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['easy', 'medium', 'hard'],
    required: true,
  },
  tags: {
    type: [String],
    enum: ['array', 'linked list', 'graph', 'dp', 'tree', 'string', 'hash table', 'sorting', 'searching',"math","stack","binary-search","matrix","divide and conquer","hashmap","sliding window","basic","two pointers","backtracking","prefix-sum","tree", "depth-first-search", "binary-tree"],
    required: true
  },
  companies: [{
    type: String,
    required: true
  }],
  constraints: {
    type: String,
    required: true
  },
  hints: [{
    type: String
  }],
  likes: {
    type: Number,
    default: 0
  },
  dislikes: {
    type: Number,
    default: 0
  },
  
  visibleTestCases: [
    {
      input: {
        type: String,
        required: true,
      },
      output: {
        type: String,
        required: true,
      },
      explanation: {
        type: String,
        required: true
      }
    }
  ],
  hiddenTestCases: [
    {
      input: {
        type: String,
        required: true,
      },
      output: {
        type: String,
        required: true,
      }
    }
  ],
  startCode: [
    {
      language: {
        type: String,
        required: true,
      },
      initialCode: {
        type: String,
        required: true
      }
    }
  ],
  referenceSolution: [
    {
      language: {
        type: String,
        required: true,
      },
      completeCode: {
        type: String,
        required: true
      }
    }
  ],
  problemCreator: {
    type: Schema.Types.ObjectId,
    ref: 'user',
    required: true
  }
}, {
  timestamps: true
});

const Problem = mongoose.model('problem', problemSchema);
module.exports = Problem;

