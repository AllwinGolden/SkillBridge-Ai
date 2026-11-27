
package com.skillbridge.skillbridge_ai.service;

import com.skillbridge.skillbridge_ai.dto.MultiJobComparisonRequest;
import com.skillbridge.skillbridge_ai.dto.MultiJobComparisonResponse;

public interface MultiJobComparisonService {

    MultiJobComparisonResponse compareJobs(
            Long resumeId,
            MultiJobComparisonRequest request,
            String email
    );
}
