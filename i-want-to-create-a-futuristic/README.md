# Ten Square SG Sky Photobooth

This is a Netlify-ready photobooth app. The public page is `index.html`, and the secret Replicate call is handled by Netlify Functions.

## The Easiest Way To Put This Online

You cannot safely upload only `index.html` if you want real Replicate AI generation. The Replicate token must stay hidden, so the whole project folder needs to go to Netlify.

### Step 1: Upload This Folder To GitHub

Upload the full folder, including:

- `index.html`
- `assets`
- `ten-square-logo.png`
- `netlify.toml`
- `netlify/functions`
- `package.json`

### Step 2: Connect GitHub To Netlify

1. Open Netlify.
2. Click **Add new site**.
3. Choose **Import an existing project**.
4. Choose your GitHub repository.
5. Use these settings:

```text
Build command: leave blank
Publish directory: .
Functions directory: netlify/functions
```

### Step 3: Add Your Replicate Token

In Netlify:

1. Go to **Site configuration**.
2. Go to **Environment variables**.
3. Add:

```text
REPLICATE_API_TOKEN=your_replicate_token_here
```

4. Save it.
5. Redeploy the site.

### Step 4: Use The Netlify URL For Your QR Code

After deployment, Netlify gives you a URL like:

```text
https://your-site-name.netlify.app
```

Use that URL for the QR code.

## What Is Connected

The app sends each captured selfie to:

```text
/.netlify/functions/generate-avatar
```

That function calls Replicate with:

- Model: `google/nano-banana-pro`
- Aspect ratio: `3:4`
- Output format: `png`
- Input image: the user's captured selfie
- Prompt: the selected hidden master prompt

The app then checks generation progress through:

```text
/.netlify/functions/prediction-status
```

The Replicate token is not inside `index.html`.
