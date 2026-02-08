import api from "./api";

const createProject = (name, description) => {
  return api.post("/projects", { name, description });
};

const createProjectWithMembers = (name, description, memberEmails) => {
  return api.post("/projects", { name, description, memberEmails });
};

const getMyProjects = () => {
  return api.get("/projects");
};

const getProjectById = (id) => {
  return api.get(`/projects/${id}`);
};

const inviteMember = (projectId, email) => {
  return api.post(`/projects/${projectId}/invite`, { email });
};

const deleteProject = (id) => {
  return api.delete(`/projects/${id}`);
};

const ProjectService = {
  createProject,
  createProjectWithMembers,
  getMyProjects,
  getProjectById,
  inviteMember,
  deleteProject,
};

export default ProjectService;
