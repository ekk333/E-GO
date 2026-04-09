package com.ego.service.message.controller;

import com.ego.common.core.result.Result;
import com.ego.service.message.domain.entity.Notification;
import com.ego.service.message.service.NotificationService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@Tag(name = "消息管理")
@RestController
@RequestMapping("/message")
@RequiredArgsConstructor
public class MessageController {

    private final NotificationService notificationService;

    @Operation(summary = "发送通知")
    @PostMapping("/send")
    public Result<Boolean> sendNotification(@RequestParam Long userId,
                                            @RequestParam String title,
                                            @RequestParam String content,
                                            @RequestParam Integer type,
                                            @RequestParam(required = false) String bizType,
                                            @RequestParam(required = false) Long bizId) {
        return Result.success(notificationService.sendNotification(userId, title, content, type, bizType, bizId));
    }

    @Operation(summary = "标记已读")
    @PostMapping("/read/{id}")
    public Result<Boolean> markAsRead(@PathVariable Long id) {
        return Result.success(notificationService.markAsRead(id));
    }

    @Operation(summary = "获取未读数量")
    @GetMapping("/unread-count/{userId}")
    public Result<Integer> getUnreadCount(@PathVariable Long userId) {
        return Result.success(notificationService.getUnreadCount(userId));
    }

    @Operation(summary = "获取通知详情")
    @GetMapping("/{id}")
    public Result<Notification> getById(@PathVariable Long id) {
        return Result.success(notificationService.getById(id));
    }
}
