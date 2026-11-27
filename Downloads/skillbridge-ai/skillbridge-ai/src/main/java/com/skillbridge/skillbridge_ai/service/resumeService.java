
package com.skillbridge.skillbridge_ai.service;

import com.skillbridge.skillbridge_ai.entity.resume;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

public interface resumeService {
    resume uploadResume(MultipartFile file, String email);
    List<resume> getMyResumes(String email);
    Map<String, Object> analyzeResume(Long resumeId, String email);
    List<Map<String, Object>> getResumeAnalysisHistory( Long resumeId, String email);
}
