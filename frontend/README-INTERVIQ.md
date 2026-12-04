# INTERVIQ — refreshed frontend

## What's changed
- Modern responsive Tailwind CSS v4 interface using the existing INTERVIQ logo.
- Refreshed dashboard, interview setup, live interview, history and login screens.
- Optional PDF resume picker with drag-and-drop, 5 MB validation and selected-file status.
- API base URL can be configured with `VITE_API_BASE_URL`.

## Run the frontend
From this folder:
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (normally http://localhost:5173).

## Resume analysis backend requirement
The resume picker is implemented in the frontend. To actually upload and extract resume details, the FastAPI backend must implement:

- `POST /api/resume/analyze`
- Content type: `multipart/form-data`
- File field: `file`
- Suggested JSON response:
```json
{
  "resume_profile": {
    "name": "Candidate name",
    "skills": ["Python", "SQL"],
    "experience": [],
    "education": []
  },
  "summary": "Short resume summary"
}
```

The frontend calls this endpoint only when a PDF has been selected. It then includes the returned profile in the interview question request. The existing backend must also accept an optional `resume_profile` field in the interview question request if you want the model to use the extracted details when generating questions.

## Other backend integrations still required
- Interview answer evaluation is not connected to this UI yet.
- Login/registration and persistent interview history are presentation screens until their backend endpoints are connected.

## Notes
- Keep `node_modules` out of source-control and ZIP handoffs. Run `npm install` after extracting.
- Do not put API keys in frontend files. Keep private keys on the backend.
