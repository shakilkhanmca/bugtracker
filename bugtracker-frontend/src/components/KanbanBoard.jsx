import React, { useState, useEffect } from "react";
import { DragDropContext, Droppable, Draggable } from "react-beautiful-dnd";
import TicketService from "../services/ticket.service";
import ProjectService from "../services/project.service";
import AuthService from "../services/auth.service";
import { HiTrash } from "react-icons/hi";
import { toast } from "react-toastify";
import TicketDetailModal from "./TicketDetailModal";

const columnsFromBackend = {
  TODO: {
    name: "To Do",
    items: [],
  },
  IN_PROGRESS: {
    name: "In Progress",
    items: [],
  },
  DONE: {
    name: "Done",
    items: [],
  },
  BACKLOG: {
    name: "Backlog",
    items: [],
  }
};

const KanbanBoard = () => {
  const [columns, setColumns] = useState(columnsFromBackend);
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [loading, setLoading] = useState(false);
  const [allTickets, setAllTickets] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const currentUser = AuthService.getCurrentUser();
  const [selectedTicket, setSelectedTicket] = useState(null);

  useEffect(() => {
    retrieveProjects();
  }, []);

  useEffect(() => {
    filterTickets();
  }, [allTickets, searchQuery, priorityFilter]);

  const retrieveProjects = async () => {
    try {
      const response = await ProjectService.getMyProjects();
      setProjects(response.data);
      if (response.data.length > 0) {
        setSelectedProject(response.data[0].id);
        retrieveTickets(response.data[0].id);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const retrieveTickets = async (projectId) => {
    setLoading(true);
    try {
      const response = await TicketService.getTicketsByProject(projectId);
      setAllTickets(response.data);
    } catch (error) {
      console.error(error);
    } finally {
        setLoading(false);
    }
  };

  const filterTickets = () => {
      const newColumns = {
          TODO: { name: "To Do", items: [] },
          IN_PROGRESS: { name: "In Progress", items: [] },
          DONE: { name: "Done", items: [] },
          BACKLOG: { name: "Backlog", items: [] }
      };

      let filteredTickets = allTickets;

      if (searchQuery) {
          filteredTickets = filteredTickets.filter(ticket => 
              ticket.title.toLowerCase().includes(searchQuery.toLowerCase())
          );
      }

      if (priorityFilter !== "ALL") {
          filteredTickets = filteredTickets.filter(ticket => 
              ticket.priority === priorityFilter
          );
      }

      filteredTickets.forEach(ticket => {
          if (newColumns[ticket.status]) {
              newColumns[ticket.status].items.push(ticket);
          } else {
               newColumns.TODO.items.push(ticket);
          }
      });
      
      setColumns(newColumns);
  };

  const handleProjectChange = (e) => {
      const projectId = e.target.value;
      setSelectedProject(projectId);
      retrieveTickets(projectId);
  };

  const onDragEnd = async (result, columns, setColumns) => {
    if (!result.destination) return;
    const { source, destination } = result;

    if (source.droppableId !== destination.droppableId) {
      const sourceColumn = columns[source.droppableId];
      const destColumn = columns[destination.droppableId];
      const sourceItems = [...sourceColumn.items];
      const destItems = [...destColumn.items];
      const [removed] = sourceItems.splice(source.index, 1);
      
      // update ticket status
      removed.status = destination.droppableId;
      destItems.splice(destination.index, 0, removed);
      
      setColumns({
        ...columns,
        [source.droppableId]: {
          ...sourceColumn,
          items: sourceItems,
        },
        [destination.droppableId]: {
          ...destColumn,
          items: destItems,
        },
      });

      // Update allTickets locally to reflect the change for filtering
      const updatedAllTickets = allTickets.map(ticket => 
        ticket.id === removed.id ? { ...ticket, status: destination.droppableId } : ticket
      );
      setAllTickets(updatedAllTickets);

      // Call API
      try {
          await TicketService.updateTicket(removed.id, { status: destination.droppableId });
      } catch (error) {
          console.error("Failed to update ticket status", error);
          // Revert changes if needed (omitted for brevity)
      }

    } else {
      const column = columns[source.droppableId];
      const copiedItems = [...column.items];
      const [removed] = copiedItems.splice(source.index, 1);
      copiedItems.splice(destination.index, 0, removed);
      setColumns({
        ...columns,
        [source.droppableId]: {
          ...column,
          items: copiedItems,
        },
      });
    }

  };

  const handleDeleteTicket = async (ticketId) => {
      if(window.confirm("Are you sure you want to delete this ticket?")) {
          try {
              await TicketService.deleteTicket(ticketId);
              toast.success("Ticket deleted successfully");
              
              // Remove from local state
              const updatedTickets = allTickets.filter(t => t.id !== ticketId);
              setAllTickets(updatedTickets);
              // Columns will update automatically via useEffect
          } catch (error) {
              console.error("Failed to delete ticket", error);
              toast.error(error.response?.data?.message || "Failed to delete ticket");
          }
      }
  };

  const handleTicketClick = (ticket) => {
      setSelectedTicket(ticket);
  };

  const handleModalClose = () => {
      setSelectedTicket(null);
  };

  const handleModalUpdate = async () => {
      // Refresh tickets to reflect changes (title, priority, assignee etc) across the board
      if (selectedProject) {
          await retrieveTickets(selectedProject);
      }
      // We might want to keep the modal open or update the selectedTicket object locally?
      // retrieveTickets will update allTickets, but selectedTicket needs to be updated too 
      // if we want the modal to show latest state without closing.
      // But TicketDetailModal uses 'ticket' prop to initialize state. 
      // A simple solution: close modal on save, or re-fetch specific ticket detail.
      // For now, let's close modal in handleSave of the modal itself? 
      // Or simply re-fetch simple ticket detail here.
  };

  return (
    <div className="h-full flex flex-col">
       <div className="flex justify-between items-center mb-6 px-4 pt-4">
        <h2 className="text-2xl font-bold text-gray-800">Kanban Board</h2>
         <div className="flex space-x-4">
            <input
                type="text"
                placeholder="Search tickets..."
                className="block w-64 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
            />
            <select
                className="block w-40 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
            >
                <option value="ALL">All Priorities</option>
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="CRITICAL">Critical</option>
            </select>
            <select
            className="block w-64 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm p-2 border"
            value={selectedProject || ""}
            onChange={handleProjectChange}
            >
            {projects.map((project) => (
                <option key={project.id} value={project.id}>
                {project.name}
                </option>
            ))}
            </select>
        </div>
      </div>
    
      <div className="flex justify-center h-full overflow-x-auto px-4 pb-4">
        <DragDropContext
          onDragEnd={(result) => onDragEnd(result, columns, setColumns)}
        >
          {Object.entries(columns).map(([columnId, column], index) => {
            return (
              <div
                className="flex flex-col bg-gray-100 rounded-lg w-80 min-w-[250px] mx-2 shadow-md"
                key={columnId}
              >
                 <div className="p-4 font-bold text-gray-700 border-b border-gray-200 bg-gray-200 rounded-t-lg">
                    {column.name} <span className="text-sm font-normal text-gray-500 ml-2">({column.items.length})</span>
                 </div>
                <div className="flex-1 p-2 overflow-y-auto min-h-[100px]">
                  <Droppable droppableId={columnId} key={columnId}>
                    {(provided, snapshot) => (
                      <div
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        className={`flex-1 min-h-[100px] transition-colors ${snapshot.isDraggingOver ? "bg-blue-50" : ""}`}
                      >
                        {column.items.map((item, index) => {
                          return (
                            <Draggable
                              key={String(item.id)}
                              draggableId={String(item.id)}
                              index={index}
                            >
                              {(provided, snapshot) => (
                                <div
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  {...provided.dragHandleProps}
                                  className={`user-select-none p-4 mb-3 bg-white rounded-md shadow-sm border border-gray-200 hover:shadow-md transition-shadow ${snapshot.isDragging ? "bg-blue-100" : ""}`}
                                    style={{ ...provided.draggableProps.style }}
                                  >
                                    <div 
                                        className="cursor-pointer" 
                                        onClick={() => handleTicketClick(item)}
                                    >
                                      <div className="flex justify-between items-start mb-2">
                                         <h5 className="font-semibold text-gray-800">{item.title}</h5>
                                          {currentUser && (currentUser.id === item.reporter.id || (selectedProject && projects.find(p => p.id === Number(selectedProject))?.owner?.id === currentUser.id)) && (
                                             <button 
                                                onClick={(e) => {
                                                    e.stopPropagation(); // Prevent opening modal
                                                    handleDeleteTicket(item.id)
                                                }}
                                                className="text-gray-400 hover:text-red-600 transition-colors"
                                                title="Delete Ticket"
                                             >
                                                 <HiTrash className="h-4 w-4" />
                                             </button>
                                         )}
                                      </div>
                                  <div className="text-xs text-gray-500 mb-2">
                                    <span className="font-semibold">Assigned: {item.assignee ? item.assignee.username : "Unassigned"}</span>
                                  </div>
                                  <div className="text-xs text-gray-500 mt-2 flex justify-between">
                                      <span className={`px-2 py-1 rounded text-white font-bold ${
                                          item.priority === 'HIGH' || item.priority === 'CRITICAL' ? 'bg-red-500' : 
                                          item.priority === 'MEDIUM' ? 'bg-yellow-500' : 'bg-green-500'
                                      }`}>
                                          {item.priority}
                                      </span>
                                      <span>{item.dueDate}</span>
                                  </div>
                                </div>
                              </div>
                              )}
                            </Draggable>
                          );
                        })}
                        {provided.placeholder}
                      </div>
                    )}
                  </Droppable>
                </div>
              </div>
            );
          })}
        </DragDropContext>
      </div>

      {selectedTicket && (
          <TicketDetailModal 
            ticket={selectedTicket} 
            onClose={handleModalClose} 
            onUpdate={handleModalUpdate}
          />
      )}
    </div>
  );
};

export default KanbanBoard;
