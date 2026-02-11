from rest_framework.views import APIView
from rest_framework.response import Response
from .validators.project1 import validate_project_1
from .validators.project2 import validate_project_2
from .validators.project3 import validate_project_3 # <--- Import New Validator

class SubmitProjectView(APIView):
    def post(self, request):
        grid_data = request.data.get('grid_data')
        project_id = request.data.get('project_id')
        
        if project_id == 3:
            result = validate_project_3(grid_data) # <--- Route to Project 3
        elif project_id == 2:
            result = validate_project_2(grid_data)
        else:
            result = validate_project_1(grid_data)
        
        return Response(result)