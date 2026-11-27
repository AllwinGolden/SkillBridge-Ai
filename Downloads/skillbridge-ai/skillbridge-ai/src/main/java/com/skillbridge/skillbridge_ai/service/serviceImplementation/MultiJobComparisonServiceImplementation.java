
package com.skillbridge.skillbridge_ai.service.serviceImplementation;

import com.skillbridge.skillbridge_ai.dto.MultiJobComparisonRequest;
import com.skillbridge.skillbridge_ai.dto.MultiJobComparisonResponse;
import com.skillbridge.skillbridge_ai.service.MultiJobComparisonService;
import com.skillbridge.skillbridge_ai.service.skillMatchingService;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;

@Service
public class MultiJobComparisonServiceImplementation
        implements MultiJobComparisonService {

    private final skillMatchingService skillMatchingService;

    public MultiJobComparisonServiceImplementation(
            skillMatchingService skillMatchingService) {
        this.skillMatchingService = skillMatchingService;
    }

    @Override
    @Transactional
    public MultiJobComparisonResponse compareJobs(
            Long resumeId,
            MultiJobComparisonRequest request,
            String email) {

        if (request == null || request.getJobIds() == null
                || request.getJobIds().size() < 2) {
            throw new IllegalArgumentException(
                    "Select at least two jobs for comparison");
        }

        List<Long> jobIds = request.getJobIds();

        Set<Long> uniqueJobIds = new HashSet<>(jobIds);

        if (uniqueJobIds.size() != jobIds.size()) {
            throw new IllegalArgumentException(
                    "Duplicate job IDs are not allowed");
        }

        MultiJobComparisonResponse response =
                new MultiJobComparisonResponse();

        response.setResumeId(resumeId);

        List<MultiJobComparisonResponse.JobComparisonResult>
                comparisons = new ArrayList<>();

        Long bestMatchJobId = null;
        int highestMatchPercentage = -1;

        for (Long jobId : jobIds) {

            if (jobId == null) {
                throw new IllegalArgumentException(
                        "Job ID cannot be null");
            }

            Map<String, Object> result =
                    skillMatchingService.matchResumeWithJob(
                            resumeId,
                            jobId,
                            email
                    );

            MultiJobComparisonResponse.JobComparisonResult
                    jobResult =
                    new MultiJobComparisonResponse
                            .JobComparisonResult();

            jobResult.setJobId((Long) result.get("jobId"));
            jobResult.setJobTitle(
                    (String) result.get("jobTitle"));
            jobResult.setCompanyName(
                    (String) result.get("companyName"));

            jobResult.setMatchedSkills(
                    (List<String>) result.get("matchedSkills"));

            jobResult.setMissingSkills(
                    (List<String>) result.get("missingSkills"));

            jobResult.setTotalRequiredSkills(
                    (Integer) result.get("totalRequiredSkills"));

            Integer percentage =
                    (Integer) result.get("matchPercentage");

            jobResult.setMatchPercentage(percentage);

            comparisons.add(jobResult);

            if (percentage != null
                    && percentage > highestMatchPercentage) {

                highestMatchPercentage = percentage;
                bestMatchJobId = jobResult.getJobId();
            }
        }

        response.setComparisons(comparisons);
        response.setBestMatchJobId(bestMatchJobId);

        return response;
    }
}
