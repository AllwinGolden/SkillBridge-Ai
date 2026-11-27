
package com.skillbridge.skillbridge_ai.dto;

import java.util.List;

public class MultiJobComparisonResponse {

    private Long resumeId;
    private Long bestMatchJobId;
    private List<JobComparisonResult> comparisons;

    public Long getResumeId() {
        return resumeId;
    }

    public void setResumeId(Long resumeId) {
        this.resumeId = resumeId;
    }

    public Long getBestMatchJobId() {
        return bestMatchJobId;
    }

    public void setBestMatchJobId(Long bestMatchJobId) {
        this.bestMatchJobId = bestMatchJobId;
    }

    public List<JobComparisonResult> getComparisons() {
        return comparisons;
    }

    public void setComparisons(List<JobComparisonResult> comparisons) {
        this.comparisons = comparisons;
    }

    public static class JobComparisonResult {

        private Long jobId;
        private String jobTitle;
        private String companyName;
        private List<String> matchedSkills;
        private List<String> missingSkills;
        private Integer totalRequiredSkills;
        private Integer matchPercentage;

        public Long getJobId() {
            return jobId;
        }

        public void setJobId(Long jobId) {
            this.jobId = jobId;
        }

        public String getJobTitle() {
            return jobTitle;
        }

        public void setJobTitle(String jobTitle) {
            this.jobTitle = jobTitle;
        }

        public String getCompanyName() {
            return companyName;
        }

        public void setCompanyName(String companyName) {
            this.companyName = companyName;
        }

        public List<String> getMatchedSkills() {
            return matchedSkills;
        }

        public void setMatchedSkills(List<String> matchedSkills) {
            this.matchedSkills = matchedSkills;
        }

        public List<String> getMissingSkills() {
            return missingSkills;
        }

        public void setMissingSkills(List<String> missingSkills) {
            this.missingSkills = missingSkills;
        }

        public Integer getTotalRequiredSkills() {
            return totalRequiredSkills;
        }

        public void setTotalRequiredSkills(Integer totalRequiredSkills) {
            this.totalRequiredSkills = totalRequiredSkills;
        }

        public Integer getMatchPercentage() {
            return matchPercentage;
        }

        public void setMatchPercentage(Integer matchPercentage) {
            this.matchPercentage = matchPercentage;
        }
    }
}
