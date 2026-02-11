from django.db import models
from django.contrib.auth.models import User

class Project(models.Model):
    title = models.CharField(max_length=200) 
    difficulty = models.CharField(max_length=20, default='JUNIOR')
    def __str__(self):
        return self.title

class UserSubmission(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    project = models.ForeignKey(Project, on_delete=models.CASCADE, null=True, blank=True)
    current_grid_state = models.JSONField()
    is_completed = models.BooleanField(default=False)
    score = models.IntegerField(default=0)
    feedback = models.JSONField(default=list)
    timestamp = models.DateTimeField(auto_now=True)