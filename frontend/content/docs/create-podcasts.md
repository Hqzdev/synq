Generate a source-based audio conversation and diagnose the asynchronous workflow.

## Quick-Start: Your First Podcast (5 Minutes)

```
1. Go to your notebook
2. Click "Generate Podcast"
3. Select sources to include
4. Choose a speaker profile (or use default)
5. Click "Generate"
6. Wait 3-10 minutes (non-blocking)
7. Download MP3 when ready
8. Done!
```

That's the minimum. Let's make it better.

## Step-by-Step: The Complete Workflow

### Step 1: Prepare Your Notebook

```
Before generating, make sure:

✓ You have sources added
  (At least 1-2 sources)

✓ Sources have been processed
  (Green "Ready" status)

✓ Notes are organized
  (If you want notes included)

✓ You know your message
  (What's the main story?)

Typical preparation: 5-10 minutes
```

### Step 2: Choose Content

```
Click "Generate Podcast"

You'll see:
- List of all sources in notebook
- List of all notes

Select which to include:
 Paper A (primary source)
 Paper B (supporting source)
☐ Old note (not relevant)
✓ Analysis note (important)

What to include:
- Primary sources: Always include
- Supporting sources: Usually include
- Notes: Include your analysis/insights
- Everything: Can overload podcast

Recommended: 3-5 sources per podcast
```

### Step 3: Choose Episode Profile

An episode profile defines the structure and tone.

**Option A: Use Preset Profile**

**Pick based on your content:**
- One main idea → Academic Presentation
- You want to explain → Solo Explanation
- Two competing views → Debate Format
- Multiple perspectives → Panel Discussion
- Want to explore → Expert Interview

### Step 4: Customize Episode Profile (Optional)

If presets don't fit, customize:

### Step 5: Create or Select Speakers

Speakers are the "voice" of your podcast.

**Option A: Use Preset Speakers**

```
SYNQ provides preset profiles:

"Expert Alex"
- Expertise: Deep knowledge
- Personality: Rigorous, patient
- Voice Model: Selected from model registry

"Curious Sam"
- Expertise: Curious newcomer
- Personality: Asks questions
- Voice Model: Selected from model registry

"Skeptic Jordan"
- Expertise: Critical perspective
- Personality: Challenges assumptions
- Voice Model: Selected from model registry

For your first podcast: Use presets
For custom podcast: Create your own
```

**Option B: Create Custom Speakers**

```
Click "Add Speaker"

Fill in:

Name: "Dr. Research Expert"

Expertise:
"20 years in AI safety research,
 deep knowledge of alignment approaches"

Personality:
"Rigorous, academic style,
 explains clearly, asks good questions"

Voice Configuration:
- Voice Model: Select from model registry (e.g., OpenAI TTS, Google TTS, ElevenLabs)
- Voice: Choose from available voices for the selected model
- Per-speaker override: Each speaker can optionally use a different voice model

Credentials are automatically resolved from the model configuration.

Example:
Name: Dr. Research Expert
Expertise: AI safety alignment research
Personality: Rigorous, academic but accessible
Voice Model: ElevenLabs TTS (from registry), Voice: professional male
```

### Step 6: Generate Podcast

```
1. Review your setup:
   Sources: ✓ Selected
   Profile: ✓ Episode profile chosen
   Speakers: ✓ Speakers configured

2. Click "Generate Podcast"

3. System begins:
   - Analyzing your content
   - Creating outline
   - Writing dialogue
   - Generating audio
   - Mixing speakers

4. Status shows progress:
   20% Outline generation
   40% Dialogue writing
   60% Audio synthesis
   80% Mixing
   100% Complete

Processing time:
- 5 minutes of content: 3-5 minutes
- 15 minutes of content: 5-10 minutes
- 30 minutes of content: 10-20 minutes
```

### Step 7: Review and Download

```
When complete:

Preview:
- Play audio sample
- Review transcript
- Check duration

Options:
✓ Download as MP3 - Save to computer
✓ Stream directly - Listen in browser
✓ Share link - Get shareable URL (if public)
✓ Regenerate - Try different speakers/profile

Download:
1. Click "Download as MP3"
2. Choose quality: 128kbps / 192kbps / 320kbps
3. Save file: podcast_[notebook]_[date].mp3
4. Listen!
```

## Understanding What Happens Behind the Scenes

```timeline
{
  "title": "Podcast generation pipeline",
  "items": [
    { "label": "1", "title": "Collect context", "body": "SYNQ loads the selected notebook sources and instructions.", "status": "complete" },
    { "label": "2", "title": "Draft script", "body": "The language model creates the podcast structure and dialogue.", "status": "current" },
    { "label": "3", "title": "Synthesize speech", "body": "The configured text-to-speech model renders the script.", "status": "upcoming" },
    { "label": "4", "title": "Save artifact", "body": "The completed output remains attached to the research workflow.", "status": "upcoming" }
  ]
}
```

### The Generation Pipeline

```
Stage 1: CONTENT ANALYSIS (1 minute)
  Your sources → What's the main story?
               → Key themes?
               → Debate points?

Stage 2: OUTLINE CREATION (2-3 minutes)
  Themes → Episode structure
        → Section breakdown
        → Talking points

Stage 3: DIALOGUE WRITING (2-3 minutes)
  Outline → Convert to natural dialogue
         → Add speaker personalities
         → Create flow and transitions

Stage 4: AUDIO SYNTHESIS (3-5 minutes per speaker)
  Script + Speaker → Text-to-speech
                  → Individual audio files
                  → High quality audio

Stage 5: MIXING & MASTERING (1-2 minutes)
  Multiple audio → Combine speakers
               → Level audio
               → Add polish
               → Final MP3

Total: 10-20 minutes for typical podcast
```

## Text-to-Speech Providers

Different providers, different qualities.

### OpenAI (Recommended)

```
Voices: 5 options (Alloy, Echo, Fable, Onyx, Shimmer)
Quality: Good, natural sounding
Speed: Fast
Cost: ~$0.015 per minute
Best for: General purpose, natural speech
Example: "I have to say, the research shows..."
```

### Google TTS

```
Voices: Many options, various accents
Quality: Excellent, very natural
Speed: Fast
Cost: ~$0.004 per minute
Best for: High quality output, accents
Example: "The research demonstrates that..."
```

## Quality Troubleshooting

### Audio Sounds Robotic

**Problem**: TTS voice sounds unnatural

**Solutions**:
```
1. Switch provider: Try Google or ElevenLabs instead
2. Choose different voice: Some voices more natural
3. Shorter sentences: Very long sentences sound robotic
4. Adjust pacing: Ask for "natural, conversational pacing"
```

### Audio Sounds Unclear

**Problem**: Hard to understand what's being said

**Solutions**:
```
1. Re-generate with different speaker
2. Try different TTS provider
3. Use speakers with clear accents
4. Lower background noise (if any)
5. Increase speech rate (if too slow)
```

### Missing Content

**Problem**: Important information isn't in podcast

**Solutions**:
```
1. Include that source in content selection
2. Review generated outline (check before generating)
3. Regenerate with clearer profile instructions
4. Try different model (more thorough model)
```

### Speakers Don't Match

**Problem**: Speakers sound like same person

**Solutions**:
```
1. Choose different voice models from the registry for each speaker
2. Choose very different voice options
3. Increase personality differences in profile
4. Try different speaker count (2 vs 3 vs 4)
```

### Generation Failed

**Problem**: "Podcast generation failed"

**Solutions**:
```
1. Check internet connection (especially TTS)
2. Try again (might be temporary issue)
3. Use local TTS (doesn't need internet)
4. Reduce source count (less to process)
5. Contact support if persistent
```

## Summary: Podcasts as Research Tool

Podcasts transform how you consume research:

```
Before: Reading papers takes time, focus
After: Listen while commuting, exercising, doing chores

Before: Can't share complex research easily
After: Share audio of your analysis

Before: Different consumption styles isolated
After: Same research, multiple formats (read/listen)
```

Podcasts aren't just for entertainment—they're a tool for making research more accessible, shareable, and consumable.

## Prerequisites

- A running SYNQ installation with access to the relevant workspace.
- Permission to open Settings when the workflow changes credentials, models, or deployment configuration.
- A small, representative source or test request that makes the result easy to verify.

## Expected result

After completing this workflow, generate a source-based audio conversation and diagnose the asynchronous workflow. Confirm the result in SYNQ before applying the same change to a larger notebook or production deployment.

## Verification checklist

- Confirm the relevant service, credential, or workspace state in the SYNQ interface.
- Repeat the action with a small test input and compare it with the expected result.
- Record any changed setting before applying it to a production deployment.

## Next step

Continue with [Secure your installation](/docs/secure-your-installation) to build on this workflow.
