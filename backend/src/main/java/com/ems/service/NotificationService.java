package com.ems.service;

import com.ems.dto.request.NotificationRequest;
import com.ems.entity.Notification;
import com.ems.entity.User;
import com.ems.exception.ResourceNotFoundException;
import com.ems.repository.NotificationRepository;
import com.ems.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
@RequiredArgsConstructor
@SuppressWarnings("null")
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;

    /**
     * Sends a notification to a single user (when userId is given) or to every user of the
     * target role. Each recipient gets their own row so read/delete state is per user.
     * Returns the number of notifications created.
     */
    @Transactional
    public int createNotification(NotificationRequest request) {
        List<User> recipients;
        if (request.getUserId() != null) {
            User user = userRepository.findById(request.getUserId())
                    .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getUserId()));
            recipients = List.of(user);
        } else {
            Notification.TargetRole target = request.getTargetRole() != null
                    ? request.getTargetRole() : Notification.TargetRole.ALL;
            recipients = target == Notification.TargetRole.ALL
                    ? userRepository.findAll()
                    : userRepository.findByRole(User.Role.valueOf(target.name()));
        }

        List<Notification> notifications = recipients.stream()
                .map(user -> Notification.builder()
                        .title(request.getTitle())
                        .message(request.getMessage())
                        .type(request.getType())
                        .targetRole(request.getTargetRole())
                        .user(user)
                        .build())
                .toList();

        notificationRepository.saveAll(notifications);
        return notifications.size();
    }

    public Page<Notification> getUserNotifications(Long userId, Pageable pageable) {
        return notificationRepository.findByUserId(userId, pageable);
    }

    public List<Notification> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndIsReadFalse(userId);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public void markAsRead(Long id) {
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notification", "id", id));
        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void deleteNotification(Long id) {
        if (!notificationRepository.existsById(id)) {
            throw new ResourceNotFoundException("Notification", "id", id);
        }
        notificationRepository.deleteById(id);
    }
}
