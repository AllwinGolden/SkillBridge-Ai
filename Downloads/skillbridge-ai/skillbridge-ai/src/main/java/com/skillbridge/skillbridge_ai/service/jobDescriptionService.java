package com.skillbridge.skillbridge_ai.service;

import com.skillbridge.skillbridge_ai.dto.jobDescriptionRequest;
import com.skillbridge.skillbridge_ai.entity.jobDescription;

import java.util.List;

public interface jobDescriptionService {

    jobDescription createJob(
            jobDescriptionRequest request, String email);

    List<jobDescription> getMyJobs(String email);

    jobDescription getJobById(Long jobId, String email);

    jobDescription updateJob(
            Long jobId, jobDescriptionRequest request, String email);

    void deleteJob(Long jobId, String email);
}