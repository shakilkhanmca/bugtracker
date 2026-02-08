import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ProjectService from '../services/project.service';
import { toast } from 'react-toastify';
import { HiFolderAdd, HiUserAdd, HiX } from 'react-icons/hi';

const CreateProject = () => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [memberEmails, setMemberEmails] = useState([]);
  const [emailInput, setEmailInput] = useState('');
  const navigate = useNavigate();

  const handleAddEmail = (e) => {
    e.preventDefault();
    const trimmedEmail = emailInput.trim();

    if (!trimmedEmail) return;

    if (!memberEmails.includes(trimmedEmail)) {
      setMemberEmails([...memberEmails, trimmedEmail]);
    }
    setEmailInput('');
  };

  const handleRemoveEmail = (email) => {
    setMemberEmails(memberEmails.filter(e => e !== email));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await ProjectService.createProjectWithMembers(name, description, memberEmails);
      toast.success("Project created successfully!");
      navigate('/dashboard/projects');
    } catch (error) {
      const resMessage =
        (error.response?.data?.message) || error.message || error.toString();
      toast.error(resMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-10">
      <div className="bg-white p-8 rounded-lg shadow-md border border-gray-200">
        <div className="flex items-center mb-6">
          <HiFolderAdd className="text-3xl text-indigo-600 mr-3" />
          <h2 className="text-2xl font-bold text-gray-800">Create New Project</h2>
        </div>

        <form onSubmit={handleCreate}>
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
              Project Name
            </label>
            <input
              type="text"
              id="name"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-indigo-500"
              placeholder="Enter project name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="description">
              Description
            </label>
            <textarea
              id="description"
              className="shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-indigo-500 h-32"
              placeholder="Enter project description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="mb-6 border-t pt-4">
            <div className="flex items-center mb-3">
              <HiUserAdd className="text-2xl text-indigo-600 mr-2" />
              <label className="block text-gray-700 text-sm font-bold">
                Add Team Members (Optional)
              </label>
            </div>

            <div className="flex gap-2 mb-3">
              <input
                type="email"
                className="shadow appearance-none border rounded flex-1 py-2 px-3 text-gray-700 leading-tight focus:outline-none focus:shadow-outline focus:border-indigo-500"
                placeholder="Enter member email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddEmail(e)}
              />
              <button
                type="button"
                onClick={handleAddEmail}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 focus:outline-none"
              >
                Add
              </button>
            </div>

            {memberEmails.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {memberEmails.map((email, index) => (
                  <div
                    key={index}
                    className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full flex items-center space-x-2"
                  >
                    <span className="text-sm font-medium">{email}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveEmail(email)}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      <HiX className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-gray-500 italic mt-2">
              Add existing users by email. Non-registered emails will be ignored.
            </p>
          </div>

          <div className="flex items-center justify-end">
            <button
              type="button"
              className="mr-4 px-4 py-2 text-gray-600 hover:text-gray-900 font-medium"
              onClick={() => navigate(-1)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-indigo-600 text-white font-bold rounded hover:bg-indigo-700 focus:outline-none focus:shadow-outline disabled:opacity-50 transition-colors"
              disabled={loading}
            >
              {loading ? 'Creating...' : 'Create Project'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProject;
