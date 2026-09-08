import json
import os
import tempfile

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_POST

from .shopping_agent import agent


@csrf_exempt
@require_POST
def chat(request):
    """
    Body: { "messages": [{"role": "user"/"assistant", "content": "..."}, ...] }
    The frontend sends the full conversation each time (same as the Streamlit
    session_state.messages list) so the agent has context for follow-ups like
    "yes, order it".
    """
    try:
        body = json.loads(request.body)
        messages = body.get("messages", [])

        result = agent.invoke({"messages": messages})
        reply = result["messages"][-1].content.replace("`", "")

        return JsonResponse({"reply": reply})

    except Exception as e:
        return JsonResponse({"reply": f"Error: {str(e)}"}, status=500)


@csrf_exempt
@require_POST
def chat_image(request):
    """
    Multipart form:
      - image: the uploaded file
      - messages: JSON string of the conversation so far (without the new message)
    Saves the image to a temp file, builds the same "I uploaded a product image..."
    prompt the Streamlit app used, runs the agent, and returns the reply.
    """
    try:
        uploaded_file = request.FILES.get("image")
        if not uploaded_file:
            return JsonResponse({"reply": "Error: no image was uploaded."}, status=400)

        messages = json.loads(request.POST.get("messages", "[]"))

        suffix = os.path.splitext(uploaded_file.name)[1] or ".jpg"
        with tempfile.NamedTemporaryFile(delete=False, suffix=suffix) as tmp:
            for chunk in uploaded_file.chunks():
                tmp.write(chunk)
            image_path = tmp.name

        prompt = (
            f"I uploaded a product image. Please analyze it and find similar products "
            f"in the store. Image path: {image_path}"
        )
        messages.append({"role": "user", "content": prompt})

        result = agent.invoke({"messages": messages})
        reply = result["messages"][-1].content.replace("`", "")

        return JsonResponse({"reply": reply})

    except Exception as e:
        return JsonResponse({"reply": f"Error: {str(e)}"}, status=500)
