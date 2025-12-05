import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient';
import { useNavigate, useParams } from 'react-router';

// ✅ Updated Zod schema matching the complete problem schema
const problemSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  tags: z.array(z.enum([
    'array', 'linked list', 'graph', 'dp', 'tree', 'string', 'hash table',
    'sorting', 'searching', 'math', 'stack', 'binary-search', 'matrix',
    'divide and conquer', 'hashmap', 'sliding window', 'basic', 'two pointers',
    'backtracking', 'prefix-sum', 'depth-first-search', 'binary-tree'
  ])).min(1, 'At least one tag is required'),
  companies: z.array(z.string().min(1, 'Company name cannot be empty')).optional(),
  constraints: z.string().min(1, 'Constraints are required'),
  hints: z.array(z.string()).optional(),
  visibleTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input required'),
      output: z.string().min(1, 'Output required'),
      explanation: z.string().min(1, 'Explanation required'),
    })
  ).min(1, 'At least one visible test case required'),
  hiddenTestCases: z.array(
    z.object({
      input: z.string().min(1, 'Input required'),
      output: z.string().min(1, 'Output required'),
    })
  ).min(1, 'At least one hidden test case required'),
  startCode: z.array(
    z.object({
      language: z.string().min(1, 'Language is required'),
      initialCode: z.string().min(1, 'Initial code required'),
    })
  ).min(1, 'At least one start code required'),
  referenceSolution: z.array(
    z.object({
      language: z.string().min(1, 'Language is required'),
      completeCode: z.string().min(1, 'Complete code required'),
    })
  ).min(1, 'At least one reference solution required'),
});

const UpdateProblemForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState(null);
  const [availableTags] = useState([
    'array', 'linked list', 'graph', 'dp', 'tree', 'string', 'hash table',
    'sorting', 'searching', 'math', 'stack', 'binary-search', 'matrix',
    'divide and conquer', 'hashmap', 'sliding window', 'basic', 'two pointers',
    'backtracking', 'prefix-sum', 'depth-first-search', 'binary-tree'
  ]);
  const [availableLanguages] = useState(['c++', 'java', 'javascript']);

  const {
    register,
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(problemSchema),
    defaultValues: {
      tags: [],
      companies: [''],
      hints: [''],
      visibleTestCases: [{ input: '', output: '', explanation: '' }],
      hiddenTestCases: [{ input: '', output: '' }],
      startCode: [
        { language: 'c++', initialCode: '' },
        { language: 'java', initialCode: '' },
        { language: 'javascript', initialCode: '' }
      ],
      referenceSolution: [
        { language: 'c++', completeCode: '' },
        { language: 'java', completeCode: '' },
        { language: 'javascript', completeCode: '' }
      ],
    },
  });

  // Field arrays for dynamic fields
  const { fields: visibleFields, append: appendVisible, remove: removeVisible } = useFieldArray({
    control,
    name: 'visibleTestCases',
  });

  const { fields: hiddenFields, append: appendHidden, remove: removeHidden } = useFieldArray({
    control,
    name: 'hiddenTestCases',
  });

  const { fields: companyFields, append: appendCompany, remove: removeCompany } = useFieldArray({
    control,
    name: 'companies',
  });

  const { fields: hintFields, append: appendHint, remove: removeHint } = useFieldArray({
    control,
    name: 'hints',
  });

  const { fields: startCodeFields } = useFieldArray({
    control,
    name: 'startCode',
  });

  const { fields: referenceSolutionFields } = useFieldArray({
    control,
    name: 'referenceSolution',
  });

  // ✅ Fetch problem by ID (prefill data)
  useEffect(() => {
    const fetchProblem = async () => {
      try {
        setLoading(true);
        const { data } = await axiosClient.get(`/problem/problemById/${id}`);
        
        // Transform data to match form structure
        const formData = {
          title: data.title || '',
          description: data.description || '',
          difficulty: data.difficulty || 'easy',
          tags: data.tags || [],
          companies: data.companies?.length > 0 ? data.companies : [''],
          constraints: data.constraints || '',
          hints: data.hints?.length > 0 ? data.hints : [''],
          visibleTestCases: data.visibleTestCases?.length > 0 
            ? data.visibleTestCases 
            : [{ input: '', output: '', explanation: '' }],
          hiddenTestCases: data.hiddenTestCases?.length > 0 
            ? data.hiddenTestCases 
            : [{ input: '', output: '' }],
          startCode: data.startCode?.length > 0 
            ? data.startCode 
            : availableLanguages.map(lang => ({ language: lang, initialCode: '' })),
          referenceSolution: data.referenceSolution?.length > 0 
            ? data.referenceSolution 
            : availableLanguages.map(lang => ({ language: lang, completeCode: '' }))
        };
        
        reset(formData);
      } catch (err) {
        console.error('Error fetching problem:', err);
        setError('Failed to load problem details');
      } finally {
        setLoading(false);
      }
    };
    
    if (id) {
      fetchProblem();
    }
  }, [id, reset, availableLanguages]);

  // ✅ Submit updated problem
  const onSubmit = async (data) => {
    try {
      setIsUpdating(true);
      
      // Filter out empty companies and hints
      const filteredData = {
        ...data,
        companies: data.companies.filter(company => company.trim() !== ''),
        hints: data.hints.filter(hint => hint.trim() !== '')
      };
   
      await axiosClient.put(`/problem/update/${id}`, filteredData);
      alert('✅ Problem updated successfully!');
      navigate('/admin/update');
    } catch (error) {
      console.error('Error updating problem:', error);
      alert(`❌ Error updating problem: ${error.response?.data || error.message}`);
    } finally {
      setIsUpdating(false);
    }
  };

  // Handle tag selection
  const handleTagToggle = (tag) => {
    const currentTags = watch('tags') || [];
    if (currentTags.includes(tag)) {
      setValue('tags', currentTags.filter(t => t !== tag));
    } else {
      setValue('tags', [...currentTags, tag]);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-error shadow-lg my-4">
        <div>
          <span>{error}</span>
          <button onClick={() => navigate('/admin/update')} className="btn btn-sm ml-4">
            Back to List
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6 max-w-7xl">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Update Problem</h1>
        <button
          onClick={() => navigate('/admin/update')}
          className="btn btn-outline"
        >
          Back to List
        </button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* ✅ Basic Information */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Basic Information</h2>
          <div className="space-y-4">
            <div className="form-control">
              <label className="label">
                <span className="label-text">Title *</span>
              </label>
              <input 
                {...register('title')} 
                className={`input input-bordered ${errors.title && 'input-error'}`}
                placeholder="Enter problem title"
              />
              {errors.title && <p className="text-error text-sm mt-1">{errors.title.message}</p>}
            </div>

            <div className="form-control">
              <label className="label">
                <span className="label-text">Description *</span>
              </label>
              <textarea
                {...register('description')}
                className={`textarea textarea-bordered h-32 ${errors.description && 'textarea-error'}`}
                placeholder="Enter problem description"
              />
              {errors.description && <p className="text-error text-sm mt-1">{errors.description.message}</p>}
            </div>

            <div className="flex gap-4">
              <div className="form-control w-1/2">
                <label className="label">
                  <span className="label-text">Difficulty *</span>
                </label>
                <select 
                  {...register('difficulty')} 
                  className={`select select-bordered ${errors.difficulty && 'select-error'}`}
                >
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
                {errors.difficulty && <p className="text-error text-sm mt-1">{errors.difficulty.message}</p>}
              </div>

              <div className="form-control w-1/2">
                <label className="label">
                  <span className="label-text">Constraints *</span>
                </label>
                <textarea
                  {...register('constraints')}
                  className={`textarea textarea-bordered ${errors.constraints && 'textarea-error'}`}
                  placeholder="Enter constraints"
                  rows={3}
                />
                {errors.constraints && <p className="text-error text-sm mt-1">{errors.constraints.message}</p>}
              </div>
            </div>
          </div>
        </div>

        {/* ✅ Tags Selection */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Tags *</h2>
          <div className="flex flex-wrap gap-2 mb-2">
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
          {errors.tags && <p className="text-error text-sm">{errors.tags.message}</p>}
          <div className="mt-2">
            <span className="text-sm text-gray-500">Selected: {watch('tags')?.join(', ') || 'None'}</span>
          </div>
        </div>

        {/* ✅ Companies */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Companies</h2>
          <div className="space-y-3">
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

        {/* ✅ Hints */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Hints</h2>
          <div className="space-y-3">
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

        {/* ✅ Visible Test Cases */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Visible Test Cases *</h2>
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => appendVisible({ input: '', output: '', explanation: '' })}
              className="btn btn-sm btn-primary"
            >
              Add Visible Test Case
            </button>

            {visibleFields.map((field, index) => (
              <div key={field.id} className="border p-4 rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Visible Test Case {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeVisible(index)}
                    className="btn btn-xs btn-error"
                    disabled={visibleFields.length <= 1}
                  >
                    Remove
                  </button>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Input *</span>
                  </label>
                  <textarea
                    {...register(`visibleTestCases.${index}.input`)}
                    className="textarea textarea-bordered w-full font-mono"
                    placeholder="Input"
                    rows={2}
                  />
                  {errors.visibleTestCases?.[index]?.input && (
                    <p className="text-error text-sm mt-1">{errors.visibleTestCases[index].input.message}</p>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Output *</span>
                  </label>
                  <textarea
                    {...register(`visibleTestCases.${index}.output`)}
                    className="textarea textarea-bordered w-full font-mono"
                    placeholder="Output"
                    rows={2}
                  />
                  {errors.visibleTestCases?.[index]?.output && (
                    <p className="text-error text-sm mt-1">{errors.visibleTestCases[index].output.message}</p>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Explanation *</span>
                  </label>
                  <textarea
                    {...register(`visibleTestCases.${index}.explanation`)}
                    className="textarea textarea-bordered w-full"
                    placeholder="Explanation"
                    rows={3}
                  />
                  {errors.visibleTestCases?.[index]?.explanation && (
                    <p className="text-error text-sm mt-1">{errors.visibleTestCases[index].explanation.message}</p>
                  )}
                </div>
              </div>
            ))}
            {errors.visibleTestCases && typeof errors.visibleTestCases.message === 'string' && (
              <p className="text-error">{errors.visibleTestCases.message}</p>
            )}
          </div>
        </div>

        {/* ✅ Hidden Test Cases */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Hidden Test Cases *</h2>
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => appendHidden({ input: '', output: '' })}
              className="btn btn-sm btn-primary"
            >
              Add Hidden Test Case
            </button>

            {hiddenFields.map((field, index) => (
              <div key={field.id} className="border p-4 rounded-lg space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Hidden Test Case {index + 1}</h4>
                  <button
                    type="button"
                    onClick={() => removeHidden(index)}
                    className="btn btn-xs btn-error"
                    disabled={hiddenFields.length <= 1}
                  >
                    Remove
                  </button>
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Input *</span>
                  </label>
                  <textarea
                    {...register(`hiddenTestCases.${index}.input`)}
                    className="textarea textarea-bordered w-full font-mono"
                    placeholder="Input"
                    rows={2}
                  />
                  {errors.hiddenTestCases?.[index]?.input && (
                    <p className="text-error text-sm mt-1">{errors.hiddenTestCases[index].input.message}</p>
                  )}
                </div>

                <div className="form-control">
                  <label className="label">
                    <span className="label-text">Output *</span>
                  </label>
                  <textarea
                    {...register(`hiddenTestCases.${index}.output`)}
                    className="textarea textarea-bordered w-full font-mono"
                    placeholder="Output"
                    rows={2}
                  />
                  {errors.hiddenTestCases?.[index]?.output && (
                    <p className="text-error text-sm mt-1">{errors.hiddenTestCases[index].output.message}</p>
                  )}
                </div>
              </div>
            ))}
            {errors.hiddenTestCases && typeof errors.hiddenTestCases.message === 'string' && (
              <p className="text-error">{errors.hiddenTestCases.message}</p>
            )}
          </div>
        </div>

        {/* ✅ Code Templates & Solutions */}
        <div className="card bg-base-100 shadow-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Code Templates & Solutions</h2>
          
          <div className="space-y-6">
            {startCodeFields.map((field, index) => {
              const language = watch(`startCode.${index}.language`) || availableLanguages[index];
              return (
                <div key={field.id} className="border p-4 rounded-lg space-y-4">
                  <h3 className="font-medium text-lg capitalize">{language}</h3>
                  
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Start Code *</span>
                    </label>
                    <textarea
                      {...register(`startCode.${index}.initialCode`)}
                      className="textarea textarea-bordered w-full font-mono"
                      rows={8}
                      placeholder={`Enter ${language} start code`}
                    />
                    <input
                      type="hidden"
                      {...register(`startCode.${index}.language`)}
                      value={language}
                    />
                    {errors.startCode?.[index]?.initialCode && (
                      <p className="text-error text-sm mt-1">{errors.startCode[index].initialCode.message}</p>
                    )}
                  </div>
                  
                  <div className="form-control">
                    <label className="label">
                      <span className="label-text">Reference Solution *</span>
                    </label>
                    <textarea
                      {...register(`referenceSolution.${index}.completeCode`)}
                      className="textarea textarea-bordered w-full font-mono"
                      rows={8}
                      placeholder={`Enter ${language} reference solution`}
                    />
                    <input
                      type="hidden"
                      {...register(`referenceSolution.${index}.language`)}
                      value={language}
                    />
                    {errors.referenceSolution?.[index]?.completeCode && (
                      <p className="text-error text-sm mt-1">{errors.referenceSolution[index].completeCode.message}</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ✅ Action Buttons */}
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => navigate('/admin/update')}
            className="btn btn-outline flex-1"
            disabled={isUpdating}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary flex-1 flex justify-center items-center gap-2"
            disabled={isUpdating}
          >
            {isUpdating ? (
              <>
                <span className="loading loading-spinner loading-sm"></span>
                Updating...
              </>
            ) : (
              'Update Problem'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default UpdateProblemForm;