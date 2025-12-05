import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import axiosClient from '../utils/axiosClient';
import { useNavigate } from 'react-router';

// Zod schema matching the problem schema
const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.array(z.enum(['array', 'linked list', 'graph', 'dp', 'tree', 'string', 'hash table', 'sorting', 'searching', "math", "stack", "binary-search", "matrix", "divide and conquer", "hashmap", "sliding window", "basic", "two pointers", "backtracking", "prefix-sum", "tree", "depth-first-search", "binary-tree"])),
  companies: z.array(z.string().min(1, 'Company name is required')),
  constraints: z.string().min(1, 'Constraints are required'),
  hints: z.array(z.string()),
  visibleTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required'),
      explanation: z.string().min(1, 'Explanation is required')
    })
  ).min(1, 'At least one visible test case required'),
  hiddenTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input is required'),
      output: z.string().min(1, 'Output is required')
    })
  ).min(1, 'At least one hidden test case required'),
  startCode: z.array(
    z.object({
      language: z.string().min(1, 'Language is required'),
      initialCode: z.string().min(1, 'Initial code is required')
    })
  ),
  referenceSolution: z.array(
    z.object({
      language: z.string().min(1, 'Language is required'),
      completeCode: z.string().min(1, 'Complete code is required')
    })
  )
});

function AdminPanel() {
  const navigate = useNavigate();
  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      title: '',
      description: '',
      difficulty: 'easy',
      tags: [],
      companies: [''],
      constraints: '',
      hints: [''],
      visibleTestCases: [{ input: '', output: '', explanation: '' }],
      hiddenTestCases: [{ input: '', output: '' }],
      startCode: [
        { language: 'c++', initialCode: '// Start coding here' },
        { language: 'java', initialCode: '// Start coding here' },
        { language: 'javascript', initialCode: '// Start coding here' }
      ],
      referenceSolution: [
        { language: 'c++', completeCode: '// Solution here' },
        { language: 'java', completeCode: '// Solution here' },
        { language: 'javascript', completeCode: '// Solution here' }
      ]
    }
  });

  const {
    fields: visibleFields,
    append: appendVisible,
    remove: removeVisible
  } = useFieldArray({
    control,
    name: 'visibleTestCases'
  });

  const {
    fields: hiddenFields,
    append: appendHidden,
    remove: removeHidden
  } = useFieldArray({
    control,
    name: 'hiddenTestCases'
  });

  const {
    fields: companyFields,
    append: appendCompany,
    remove: removeCompany
  } = useFieldArray({
    control,
    name: 'companies'
  });

  const {
    fields: hintFields,
    append: appendHint,
    remove: removeHint
  } = useFieldArray({
    control,
    name: 'hints'
  });

  const availableTags = [
    'array', 'linked list', 'graph', 'dp', 'tree', 'string', 'hash table',
    'sorting', 'searching', 'math', 'stack', 'binary-search', 'matrix',
    'divide and conquer', 'hashmap', 'sliding window', 'basic', 'two pointers',
    'backtracking', 'prefix-sum', 'depth-first-search', 'binary-tree'
  ];

  const availableLanguages = ['c++', 'java', 'javascript'];

  const onSubmit = async (data) => {
    try {
      // Filter out empty companies and hints
      const filteredData = {
        ...data,
        companies: data.companies.filter(company => company.trim() !== ''),
        hints: data.hints.filter(hint => hint.trim() !== '')
      };

      await axiosClient.post('/problem/create', filteredData);
      alert('Problem created successfully!');
      navigate('/admin/update');
    } catch (error) {
      alert(`Error: ${error.response?.data || error.message}`);
    }
  };

  const handleTagToggle = (tag) => {
    const currentTags = watch('tags') || [];
    if (currentTags.includes(tag)) {
      setValue('tags', currentTags.filter(t => t !== tag));
    } else {
      setValue('tags', [...currentTags, tag]);
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <h1 className="text-3xl font-bold mb-6">Create New Problem</h1>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Basic Information */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Title*</span>
              </label>
              <input
                {...register('title')}
                className={`input input-bordered ${errors.title && 'input-error'}`}
                placeholder="Enter problem title"
              />
              {errors.title && (
                <span className="text-error text-sm">{errors.title.message}</span>
              )}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Description*</span>
              </label>
              <textarea
                {...register('description')}
                className={`textarea textarea-bordered h-32 ${errors.description && 'textarea-error'}`}
                placeholder="Enter problem description"
              />
              {errors.description && (
                <span className="text-error text-sm">{errors.description.message}</span>
              )}
            </div>

            <div className="flex gap-4">
              <div className="form-control w-1/2">
                <label className="label">
                  <span className="label-text">Difficulty*</span>
                </label>
                <select
                  {...register('difficulty')}
                  className={`select select-bordered ${errors.difficulty && 'select-error'}`}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                {errors.difficulty && (
                  <span className="text-error text-sm">{errors.difficulty.message}</span>
                )}
              </div>

              <div className="form-control w-1/2">
                <label className="label">
                  <span className="label-text">Constraints*</span>
                </label>
                <textarea
                  {...register('constraints')}
                  className={`textarea textarea-bordered ${errors.constraints && 'textarea-error'}`}
                  placeholder="Enter constraints"
                  rows={3}
                />
                {errors.constraints && (
                  <span className="text-error text-sm">{errors.constraints.message}</span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Tags */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Tags*</h2>
          <div className="flex flex-wrap gap-2">
            {availableTags.map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => handleTagToggle(tag)}
                className={`btn btn-sm ${watch('tags')?.includes(tag) ? 'btn-primary' : 'btn-outline'}`}
              >
                {tag}
              </button>
            ))}
          </div>
          {errors.tags && (
            <span className="text-error text-sm mt-2">{errors.tags.message}</span>
          )}
        </div>

        {/* Companies */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Companies</h2>
          <div className="space-y-4">
            {companyFields.map((field, index) => (
              <div key={field.id} className="flex gap-2 items-center">
                <input
                  {...register(`companies.${index}`)}
                  className="input input-bordered flex-1"
                  placeholder={`Company ${index + 1}`}
                />
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => removeCompany(index)}
                    className="btn btn-sm btn-error"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => appendCompany('')}
              className="btn btn-sm btn-primary"
            >
              Add Company
            </button>
          </div>
        </div>

        {/* Hints */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Hints</h2>
          <div className="space-y-4">
            {hintFields.map((field, index) => (
              <div key={field.id} className="flex gap-2 items-center">
                <textarea
                  {...register(`hints.${index}`)}
                  className="textarea textarea-bordered flex-1"
                  placeholder={`Hint ${index + 1}`}
                  rows={2}
                />
                {index > 0 && (
                  <button
                    type="button"
                    onClick={() => removeHint(index)}
                    className="btn btn-sm btn-error"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={() => appendHint('')}
              className="btn btn-sm btn-primary"
            >
              Add Hint
            </button>
          </div>
        </div>

        {/* Test Cases */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Test Cases</h2>
          
          {/* Visible Test Cases */}
          <div className="space-y-4 mb-6">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Visible Test Cases*</h3>
              <button
                type="button"
                onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
                className="btn btn-sm btn-primary"
              >
                Add Visible Case
              </button>
            </div>
            
            {visibleFields.map((field, index) => (
              <div key={field.id} className="border p-4 rounded-lg space-y-2">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Visible Test Case {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeVisible(index)}
                    className="btn btn-xs btn-error"
                  >
                    Remove
                  </button>
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Input*</span>
                  </label>
                  <textarea
                    {...register(`visibleTestCases.${index}.input`)}
                    placeholder="Input"
                    className="textarea textarea-bordered w-full font-mono"
                    rows={2}
                  />
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Output*</span>
                  </label>
                  <textarea
                    {...register(`visibleTestCases.${index}.output`)}
                    placeholder="Output"
                    className="textarea textarea-bordered w-full font-mono"
                    rows={2}
                  />
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Explanation*</span>
                  </label>
                  <textarea
                    {...register(`visibleTestCases.${index}.explanation`)}
                    placeholder="Explanation"
                    className="textarea textarea-bordered w-full"
                    rows={3}
                  />
                </div>
              </div>
            ))}
            {errors.visibleTestCases && (
              <span className="text-error text-sm">{errors.visibleTestCases.message}</span>
            )}
          </div>

          {/* Hidden Test Cases */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="font-medium">Hidden Test Cases*</h3>
              <button
                type="button"
                onClick={() => appendHidden({ input: '', output: '' })}
                className="btn btn-sm btn-primary"
              >
                Add Hidden Case
              </button>
            </div>
            
            {hiddenFields.map((field, index) => (
              <div key={field.id} className="border p-4 rounded-lg space-y-2">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Hidden Test Case {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeHidden(index)}
                    className="btn btn-xs btn-error"
                  >
                    Remove
                  </button>
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Input*</span>
                  </label>
                  <textarea
                    {...register(`hiddenTestCases.${index}.input`)}
                    placeholder="Input"
                    className="textarea textarea-bordered w-full font-mono"
                    rows={2}
                  />
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Output*</span>
                  </label>
                  <textarea
                    {...register(`hiddenTestCases.${index}.output`)}
                    placeholder="Output"
                    className="textarea textarea-bordered w-full font-mono"
                    rows={2}
                  />
                </div>
              </div>
            ))}
            {errors.hiddenTestCases && (
              <span className="text-error text-sm">{errors.hiddenTestCases.message}</span>
            )}
          </div>
        </div>

        {/* Code Templates and Solutions */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Code Templates & Solutions</h2>
          
          <div className="space-y-6">
            {availableLanguages.map((language, langIndex) => (
              <div key={language} className="border p-4 rounded-lg space-y-4">
                <h3 className="font-medium text-lg capitalize">{language}</h3>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Start Code*</span>
                  </label>
                  <textarea
                    {...register(`startCode.${langIndex}.initialCode`)}
                    className="textarea textarea-bordered w-full font-mono"
                    rows={8}
                  />
                  <input
                    type="hidden"
                    {...register(`startCode.${langIndex}.language`)}
                    value={language}
                  />
                </div>
                
                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Reference Solution*</span>
                  </label>
                  <textarea
                    {...register(`referenceSolution.${langIndex}.completeCode`)}
                    className="textarea textarea-bordered w-full font-mono"
                    rows={8}
                  />
                  <input
                    type="hidden"
                    {...register(`referenceSolution.${langIndex}.language`)}
                    value={language}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate('/admin/update')}
            className="btn btn-outline flex-1"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary flex-1"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create Problem'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default AdminPanel;