
package com.skillbridge.skillbridge_ai.service;

import java.util.Map;

public interface careerRoadmapService {

    Map<String, Object> generateRoadmap(
            Long resumeId,
            String email
    );

    Map<String, Object> getMyRoadmap(
            Long resumeId,
            String email
    );

//    Map<String, Object> updateTaskStatus(
//            Long roadmapId,
//            String taskId,
//            boolean completed,
//            String email
//    );
}
