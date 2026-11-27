
package com.skillbridge.skillbridge_ai.service;

import java.util.Map;

public interface skillMatchingService {

    Map<String, Object> matchResumeWithJob(
            Long resumeId,
            Long jobId,
            String email
    );
}
