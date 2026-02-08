import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import ProjectService from '../services/project.service';
import TicketService from '../services/ticket.service';
import { toast } from "react-toastify";
import { HiArrowLeft, HiPlus, HiUserAdd, HiTrash } from 'react-icons/hi';
import AuthService from '../services/auth.service';
import { useNavigate } from "react-router-dom";

const ProjectDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const currentUser = AuthService.getCurrentUser();

  useEffect(() => {
    retrieveProjectDetails();
  }, [id]);

  const retrieveProjectDetails = async () => {
    try {
      const projectResponse = await ProjectService.getProjectById(id);
      setProject(projectResponse.data);
      
      const ticketsResponse = await TicketService.getTicketsByProject(id);
      setTickets(ticketsResponse.data);
    } catch (error) {
      console.error("Error retrieving project details:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e) => {
      e.preventDefault();
      if(!inviteEmail) return;

      try {
          await ProjectService.inviteMember(id, inviteEmail);
          toast.success("User invited successfully");
          setShowInviteModal(false);
          setInviteEmail("");
      } catch (error) {
          console.error("Error inviting user:", error);
          toast.error(error.response?.data?.message || "Failed to invite user");
      }
  };

  const handleDeleteProject = async () => {
      if(window.confirm("Are you sure you want to delete this project? This action cannot be undone.")) {
          try {
              await ProjectService.deleteProject(id);
              toast.success("Project deleted successfully");
              navigate("/dashboard/projects");
          } catch (error) {
               console.error("Error deleting project:", error);
               toast.error(error.response?.data?.message || "Failed to delete project");
          }
      }
  };

  if (loading) {
    return <div className="text-center py-10">Loading project details...</div>;
  }

  if (!project) {
      return <div className="text-center py-10">Project not found.</div>;
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link to="/dashboard/projects" className="inline-flex items-center text-indigo-600 hover:text-indigo-800 mb-4 transition-colors">
            <HiArrowLeft className="mr-1" /> Back to Projects
        </Link>
        <div className="flex justify-between items-start">
            <div>
                <h2 className="text-3xl font-bold text-gray-900">{project.name}</h2>
                <p className="mt-2 text-gray-600">{project.description}</p>
            </div>
            <div className="flex space-x-2">
                {currentUser && project.owner && currentUser.id === project.owner.id && (
                    <button 
                        onClick={handleDeleteProject}
                        className="bg-red-600 text-white px-4 py-2 rounded-md hover:bg-red-700 transition-colors inline-flex items-center"
                    >
                        <HiTrash className="mr-1" /> Delete Project
                    </button>
                )}
                <button 
                    onClick={() => setShowInviteModal(true)}
                    className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors inline-flex items-center"
                >
                    <HiUserAdd className="mr-1" /> Invite Member
                </button>
                <Link to="/dashboard/create-ticket" className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors inline-flex items-center">
                    <HiPlus className="mr-1" /> Create Ticket
                </Link>
            </div>
        </div>
      </div>

      <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-6">
          <div className="px-4 py-5 sm:px-6">
             <h3 className="text-lg leading-6 font-medium text-gray-900">Project Stats</h3>
          </div>
          <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
            <dl className="sm:divide-y sm:divide-gray-200">
                <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Total Tickets</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{tickets.length}</dd>
                </div>
                 <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                    <dt className="text-sm font-medium text-gray-500">Team Members</dt>
                    <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">
                         {project.members && project.members.map(member => (
                             <span key={member.id} className="inline-block bg-gray-200 rounded-full px-3 py-1 text-sm font-semibold text-gray-700 mr-2 mb-2">
                                 {member.username}
                             </span>
                         ))}
                    </dd>
                </div>
            </dl>
          </div>
      </div>

      <h3 className="text-xl font-bold text-gray-800 mb-4">Tickets</h3>
      {tickets.length === 0 ? (
        <div className="text-center py-8 bg-gray-50 rounded-lg border border-dashed border-gray-300">
          <p className="text-gray-500">No tickets found for this project.</p>
        </div>
      ) : (
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul role="list" className="divide-y divide-gray-200">
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                 <Link to={`/dashboard/ticket/${ticket.id}`} className="block hover:bg-gray-50">
                  <div className="px-4 py-4 sm:px-6">
                    <div className="flex items-center justify-between">
                      <p className="truncate text-sm font-medium text-indigo-600">{ticket.title}</p>
                      <div className="ml-2 flex flex-shrink-0">
                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                            ${ticket.status === 'DONE' ? 'bg-green-100 text-green-800' : 
                              ticket.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' : 
                              'bg-gray-100 text-gray-800'}`}>
                          {ticket.status}
                        </span>
                      </div>
                    </div>
                    <div className="mt-2 sm:flex sm:justify-between">
                      <div className="sm:flex">
                        <p className="flex items-center text-sm text-gray-500">
                          {ticket.priority} Priority
                        </p>
                        <p className="flex items-center text-sm text-gray-500 ml-4">
                            Assignee: {ticket.assignee ? ticket.assignee.username : "Unassigned"}
                        </p>
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 sm:mt-0">
                        <p>
                          Due: <time dateTime={ticket.dueDate}>{ticket.dueDate}</time>
                        </p>
                      </div>
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      {showInviteModal && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
              <div className="bg-white rounded-lg p-6 max-w-sm w-full">
                  <h3 className="text-lg font-bold mb-4">Invite Team Member</h3>
                  <form onSubmit={handleInvite}>
                      <div className="mb-4">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                          <input 
                            type="email" 
                            required 
                            className="w-full border rounded-md p-2"
                            value={inviteEmail}
                            onChange={(e) => setInviteEmail(e.target.value)}
                            placeholder="user@example.com"
                          />
                      </div>
                      <div className="flex justify-end space-x-2">
                          <button 
                            type="button" 
                            onClick={() => setShowInviteModal(false)}
                            className="bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400"
                          >
                              Cancel
                          </button>
                          <button 
                            type="submit" 
                            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
                          >
                              Invite
                          </button>
                      </div>
                  </form>
              </div>
          </div>
      )}
    </div>
  );
};

export default ProjectDetail;
