from openai import OpenAI
from dotenv import load_dotenv
import os

load_dotenv()

key = os.getenv("OPENAI_API_KEY")
print("Kulcs betöltve:", bool(key))
print("Kulcs eleje:", key[:10] + "..." if key else "NINCS")

client = OpenAI(api_key=key)

resp = client.responses.create(
    model="gpt-4o-mini",
    input="Mondj egy mondatot a Forma–1-ről magyarul."
)

print("Válasz:", resp.output_text)
