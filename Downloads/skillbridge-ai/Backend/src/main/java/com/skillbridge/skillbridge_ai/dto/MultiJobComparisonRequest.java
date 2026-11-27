
package com.skillbridge.skillbridge_ai.dto;

import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

import java.util.List;

public class MultiJobComparisonRequest {

    @NotEmpty(message = "Please select at least two jobs")
    @Size(min = 2, message = "Select at least two jobs for comparison")
    private List<Long> jobIds;

    public List<Long> getJobIds() {
        return jobIds;
    }

    public void setJobIds(List<Long> jobIds) {
        this.jobIds = jobIds;
    }
}
