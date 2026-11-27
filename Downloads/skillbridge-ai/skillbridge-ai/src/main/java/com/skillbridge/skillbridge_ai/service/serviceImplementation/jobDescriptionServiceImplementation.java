package com.skillbridge.skillbridge_ai.service.serviceImplementation;

import com.skillbridge.skillbridge_ai.dto.jobDescriptionRequest;
import com.skillbridge.skillbridge_ai.entity.jobDescription;
import com.skillbridge.skillbridge_ai.entity.user;
import com.skillbridge.skillbridge_ai.repository.jobDescriptionRepository;
import com.skillbridge.skillbridge_ai.service.jobDescriptionService;
import com.skillbridge.skillbridge_ai.service.userService;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class jobDescriptionServiceImplementation
        implements jobDescriptionService {

    private final jobDescriptionRepository jobRepository;
    private final userService userService;

    public jobDescriptionServiceImplementation(
            jobDescriptionRepository jobRepository,
            userService userService) {
        this.jobRepository = jobRepository;
        this.userService = userService;
    }

    @Override
    @Transactional
    public jobDescription createJob(
            jobDescriptionRequest request, String email) {

        user owner = userService.getUserByEmail(email);

        jobDescription job = new jobDescription();
        copyRequest(request, job);
        job.setOwner(owner);

        return jobRepository.save(job);
    }

    @Override
    @Transactional(readOnly = true)
    public List<jobDescription> getMyJobs(String email) {

        user owner = userService.getUserByEmail(email);

        return jobRepository
                .findByOwner_IdOrderByCreatedAtDesc(owner.getId());
    }

    @Override
    @Transactional(readOnly = true)
    public jobDescription getJobById(Long jobId, String email) {

        user owner = userService.getUserByEmail(email);

        return jobRepository
                .findByIdAndOwner_Id(jobId, owner.getId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Job description not found or access denied"
                        )
                );
    }

    @Override
    @Transactional
    public jobDescription updateJob(
            Long jobId,
            jobDescriptionRequest request,
            String email) {

        jobDescription job = getJobById(jobId, email);

        copyRequest(request, job);

        return jobRepository.save(job);
    }

    @Override
    @Transactional
    public void deleteJob(Long jobId, String email) {

        jobDescription job = getJobById(jobId, email);

        jobRepository.delete(job);
    }

    private void copyRequest(
            jobDescriptionRequest request, jobDescription job) {

        job.setTitle(request.getTitle().trim());

        job.setCompanyName(
                request.getCompanyName() == null
                        || request.getCompanyName().isBlank()
                        ? null
                        : request.getCompanyName().trim());

        job.setDescription(request.getDescription().trim());
        job.setRequiredSkills(request.getRequiredSkills().trim());
    }
}