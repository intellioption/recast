package com.recast.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VideoScriptDto {
    private String title;
    private List<SceneDto> scenes;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class SceneDto {
        private int sceneNumber;
        private int duration;         // seconds
        private String voiceoverText;
        private String onScreenText;  // may contain [HIGHLIGHT], [POP], [FADE] markers
        private String visualCues;
        private String soundEffectCues;
    }
}
