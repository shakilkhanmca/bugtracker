package com.bugtracker.payload.request;

import jakarta.validation.constraints.NotBlank;
import java.util.List;

public class ProjectRequest {
    @NotBlank
    private String name;

    private String description;
    
    private List<String> memberEmails;

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }
    
    public List<String> getMemberEmails() {
        return memberEmails;
    }
    
    public void setMemberEmails(List<String> memberEmails) {
        this.memberEmails = memberEmails;
    }
}

