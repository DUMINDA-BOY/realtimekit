export default {
  async fetch(request, env) {
    try {
      const url = new URL(request.url);

      if (url.pathname === '/api/enter' && request.method === 'POST') {
        const { name, password, roomKey } = await request.json();
        const isTutorHost = url.hostname.startsWith('host.');

        if (isTutorHost && (!env.TUTOR_PASSWORD || password !== env.TUTOR_PASSWORD)) {
          return Response.json({ error: 'Wrong tutor password' }, { status: 401 });
        }

        const rooms = JSON.parse(env.ROOMS_JSON || '{}');
        const key = (roomKey || 'default').toLowerCase().replace(/[^a-z0-9-]/g, '');
        const meetingId = rooms[key] || (key === 'default' ? env.PERMANENT_ROOM_ID : null);

        if (!meetingId) {
          return Response.json({ error: `Classroom "${key}" is not configured.` }, { status: 404 });
        }

        const base = ["https:/", "api." + "cloudflare.com", "client", "v4", "accounts", env.CF_ACCOUNT_ID, "realtime", "kit", env.RTK_APP_ID].join("/");
        const partRes = await fetch(`${base}/meetings/${meetingId}/participants`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${env.CF_API_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            name: name || (isTutorHost ? 'Tutor' : 'Student'),
            preset_name: isTutorHost ? 'group_call_host' : 'group_call_participant',
            custom_participant_id: `${isTutorHost ? 'tutor' : 'student'}-${Date.now()}`,
          }),
        });
        const partData = await partRes.json();
        if (!partData.success) {
          return Response.json({ error: partData.errors?.[0]?.message || JSON.stringify(partData) }, { status: 500 });
        }

        const partObj = partData.data || partData.result;
        return Response.json({ authToken: partObj?.token });
      }

      return env.ASSETS.fetch(request);
    } catch (err) {
      return Response.json({ error: err.message || String(err) }, { status: 500 });
    }
  },
};
