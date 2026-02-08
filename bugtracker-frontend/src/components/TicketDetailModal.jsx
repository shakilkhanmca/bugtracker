import React, { useState, useEffect } from 'react';
import TicketService from '../services/ticket.service';
import ProjectService from '../services/project.service';
import { toast } from 'react-toastify';
import { HiX } from 'react-icons/hi';

const TicketDetailModal = ({ ticket, onClose, onUpdate }) => {
    const [comments, setComments] = useState([]);
    const [newComment, setNewComment] = useState("");
    const [editMode, setEditMode] = useState(false);
    const [editedTicket, setEditedTicket] = useState({ ...ticket });
    const [members, setMembers] = useState([]);

    useEffect(() => {
        setEditedTicket({ ...ticket });
        retrieveComments();
        if(ticket.project) {
            retrieveProjectMembers(ticket.project.id);
        }
    }, [ticket]);

    const retrieveComments = async () => {
        try {
            const response = await TicketService.getComments(ticket.id);
            setComments(response.data);
        } catch (error) {
            console.error("Error fetching comments:", error);
        }
    };

    const retrieveProjectMembers = async (projectId) => {
        try {
             const response = await ProjectService.getProjectById(projectId);
             setMembers(response.data.members || []);
        } catch (error) {
            console.error("Error fetching members:", error);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if(!newComment.trim()) return;

        try {
            await TicketService.addComment(ticket.id, newComment);
            setNewComment("");
            retrieveComments();
            toast.success("Comment added");
        } catch (error) {
            console.error("Error adding comment:", error);
            toast.error("Failed to add comment");
        }
    };

    const handleEditChange = (e) => {
        const { name, value } = e.target;
        setEditedTicket({ ...editedTicket, [name]: value });
    };

    const handleSave = async () => {
        try {
            const ticketRequest = {
                title: editedTicket.title,
                description: editedTicket.description,
                priority: editedTicket.priority,
                status: editedTicket.status,
                dueDate: editedTicket.dueDate,
                // Assignee username needs to be handled carefully if changed
                assigneeUsername: editedTicket.assigneeUsername || (editedTicket.assignee ? editedTicket.assignee.username : null)
            };
            
            // If assignee object exists but username string is empty in request, we might need logic.
            // But select input updates 'assigneeUsername' directly in editedTicket probably?
            // Let's ensure input name matches state
            
            await TicketService.updateTicket(ticket.id, ticketRequest);
            toast.success("Ticket updated successfully");
            setEditMode(false);
            onUpdate(); // Refresh parent
            onClose(); // Close modal on save? Maybe keep open? Let's keep open but exit edit mode.
            // Ideally we should re-fetch ticket to get updated object (e.g. populated assignee)
            // But onUpdate might trigger parent re-render.
        } catch (error) {
            console.error("Error updating ticket:", error);
            toast.error("Failed to update ticket");
        }
    };
    
    // Helper to handle assignee change from Select
    const handleAssigneeChange = (e) => {
        const username = e.target.value;
        setEditedTicket({ ...editedTicket, assigneeUsername: username });
    };

    return (
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50 overflow-y-auto">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col">
                <div className="flex justify-between items-start p-6 border-b">
                    {editMode ? (
                        <input 
                            type="text" 
                            name="title"
                            value={editedTicket.title} 
                            onChange={handleEditChange}
                            className="text-xl font-bold text-gray-900 border-b border-gray-300 focus:outline-none focus:border-indigo-500 w-full"
                        />
                    ) : (
                        <h3 className="text-xl font-bold text-gray-900">{ticket.title}</h3>
                    )}
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-500 ml-4">
                        <HiX className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto flex-1">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                        <div className="col-span-2 space-y-4">
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">Description</h4>
                                {editMode ? (
                                    <textarea 
                                        name="description" 
                                        value={editedTicket.description} 
                                        onChange={handleEditChange}
                                        rows={4}
                                        className="w-full border rounded-md p-2"
                                    />
                                ) : (
                                    <p className="text-gray-700 whitespace-pre-wrap">{ticket.description || "No description provided."}</p>
                                )}
                            </div>
                        </div>

                        <div className="space-y-4 bg-gray-50 p-4 rounded-md">
                            <div>
                                <label className="block text-xs font-medium text-gray-500 uppercase">Status</label>
                                {editMode ? (
                                     <select name="status" value={editedTicket.status} onChange={handleEditChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-1 text-sm">
                                        <option value="TODO">To Do</option>
                                        <option value="IN_PROGRESS">In Progress</option>
                                        <option value="DONE">Done</option>
                                    </select>
                                ) : (
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                                        ${ticket.status === 'DONE' ? 'bg-green-100 text-green-800' : 
                                          ticket.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' : 
                                          'bg-gray-100 text-gray-800'}`}>
                                        {ticket.status}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-500 uppercase">Priority</label>
                                {editMode ? (
                                    <select name="priority" value={editedTicket.priority} onChange={handleEditChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-1 text-sm">
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                        <option value="CRITICAL">Critical</option>
                                    </select>
                                ) : (
                                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium 
                                        ${ticket.priority === 'HIGH' || ticket.priority === 'CRITICAL' ? 'bg-red-100 text-red-800' : 
                                          ticket.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800' : 
                                          'bg-green-100 text-green-800'}`}>
                                        {ticket.priority}
                                    </span>
                                )}
                            </div>

                            <div>
                                <label className="block text-xs font-medium text-gray-500 uppercase">Assignee</label>
                                {editMode ? (
                                    <select 
                                        name="assigneeUsername" // Matches update logic
                                        value={editedTicket.assigneeUsername || (editedTicket.assignee ? editedTicket.assignee.username : "")} 
                                        onChange={handleAssigneeChange} 
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-1 text-sm"
                                    >
                                        <option value="">Unassigned</option>
                                        {members.map(m => (
                                            <option key={m.id} value={m.username}>{m.username}</option>
                                        ))}
                                    </select>
                                ) : (
                                    <div className="flex items-center mt-1">
                                        <span className="text-sm text-gray-900">{ticket.assignee ? ticket.assignee.username : "Unassigned"}</span>
                                    </div>
                                )}
                            </div>
                            
                            <div>
                                <label className="block text-xs font-medium text-gray-500 uppercase">Due Date</label>
                                {editMode ? (
                                    <input 
                                        type="date" 
                                        name="dueDate" 
                                        value={editedTicket.dueDate || ""} 
                                        onChange={handleEditChange}
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm border p-1 text-sm"
                                    />
                                ) : (
                                    <span className="text-sm text-gray-900">{ticket.dueDate || "No date set"}</span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="border-t pt-6">
                        <h4 className="text-lg font-bold text-gray-900 mb-4">Comments</h4>
                        <div className="space-y-4 mb-6 max-h-60 overflow-y-auto">
                            {comments.length === 0 ? (
                                <p className="text-gray-500 italic">No comments yet.</p>
                            ) : (
                                comments.map(comment => (
                                    <div key={comment.id} className="bg-gray-50 p-3 rounded-md">
                                        <div className="flex justify-between items-center mb-1">
                                            <span className="font-semibold text-sm text-gray-900">{comment.author.username}</span>
                                            <span className="text-xs text-gray-500">{new Date(comment.createdAt).toLocaleString()}</span>
                                        </div>
                                        <p className="text-sm text-gray-700">{comment.content}</p>
                                    </div>
                                ))
                            )}
                        </div>
                        
                        <form onSubmit={handleCommentSubmit}>
                            <textarea
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Add a comment..."
                                className="w-full border rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500"
                                rows={2}
                            />
                            <div className="mt-2 flex justify-end">
                                <button type="submit" className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm hover:bg-indigo-700">
                                    Post Comment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>

                <div className="bg-gray-50 px-6 py-4 flex justify-end space-x-3 rounded-b-lg">
                    {editMode ? (
                        <>
                            <button onClick={() => setEditMode(false)} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm hover:bg-gray-50">
                                Cancel
                            </button>
                            <button onClick={handleSave} className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm hover:bg-indigo-700">
                                Save Changes
                            </button>
                        </>
                    ) : (
                        <>
                             <button onClick={onClose} className="bg-white border border-gray-300 text-gray-700 px-4 py-2 rounded-md text-sm hover:bg-gray-50">
                                Close
                            </button>
                            <button onClick={() => setEditMode(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm hover:bg-indigo-700">
                                Edit Ticket
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TicketDetailModal;
