package com.bugtracker.service;

import com.bugtracker.model.Project;
import com.bugtracker.model.Ticket;
import com.bugtracker.model.User;
import com.bugtracker.repository.CommentRepository;
import com.bugtracker.repository.ProjectRepository;
import com.bugtracker.repository.TicketRepository;
import com.bugtracker.repository.UserRepository;
import com.bugtracker.payload.request.ProjectRequest;
import com.bugtracker.security.services.UserDetailsImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class ProjectService {

    @Autowired
    ProjectRepository projectRepository;

    @Autowired
    UserRepository userRepository;

    @Autowired
    TicketRepository ticketRepository;

    @Autowired
    CommentRepository commentRepository;

    public Project createProject(ProjectRequest projectRequest) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        User owner = userRepository.findById(userDetails.getId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        Project project = new Project();
        project.setName(projectRequest.getName());
        project.setDescription(projectRequest.getDescription());
        project.setOwner(owner);
        project.getMembers().add(owner);
        
        if (projectRequest.getMemberEmails() != null && !projectRequest.getMemberEmails().isEmpty()) {
            for (String email : projectRequest.getMemberEmails()) {
                Optional<User> memberOpt = userRepository.findByEmail(email);
                if (memberOpt.isPresent() && !project.getMembers().contains(memberOpt.get())) {
                    project.getMembers().add(memberOpt.get());
                }
            }
        }

        return projectRepository.save(project);
    }

    public List<Project> getMyProjects() {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        return projectRepository.findByMembersId(userDetails.getId());
    }

    public Project getProjectById(Long id) {
        return projectRepository.findById(id).orElseThrow(() -> new RuntimeException("Project not found"));
    }

    @Transactional
    public void addMember(Long projectId, String username) {
        Project project = getProjectById(projectId);
        User user = userRepository.findByUsername(username).orElseThrow(() -> new RuntimeException("User not found"));
        project.getMembers().add(user);
        projectRepository.save(project);
    }

    @Transactional
    public void addMemberByEmail(Long projectId, String email) {
        Project project = getProjectById(projectId);
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));

        if (project.getMembers().contains(user)) {
            throw new RuntimeException("User is already a member of this project");
        }

        project.getMembers().add(user);
        projectRepository.save(project);
    }

    @Transactional
    public void removeMember(Long projectId, Long userId) {
        Project project = getProjectById(projectId);
        User user = userRepository.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        project.getMembers().remove(user);
        projectRepository.save(project);
    }

    @Transactional
    public void deleteProject(Long projectId) {
        UserDetailsImpl userDetails = (UserDetailsImpl) SecurityContextHolder.getContext().getAuthentication()
                .getPrincipal();
        Project project = getProjectById(projectId);

        if (!project.getOwner().getId().equals(userDetails.getId())) {
            throw new RuntimeException("You are not authorized to delete this project");
        }

        List<Ticket> tickets = ticketRepository.findByProjectId(projectId);
        for (Ticket ticket : tickets) {
            commentRepository.deleteAll(commentRepository.findByTicketId(ticket.getId()));
        }

        ticketRepository.deleteAll(tickets);
        projectRepository.deleteById(projectId);
    }
}
