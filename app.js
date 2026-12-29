(() => {
  "use strict";

  const el = (id) => document.getElementById(id);
  const widget = document.querySelector("polli-connect");
  const key = () => (widget && widget.apiKey ? widget.apiKey : null);
  const MODEL = "openai/gpt-5.4-nano";

  const OBJECTS = {
    pen: {
      label: "Ballpoint pen",
      parts: [
        {
          id: "click",
          name: "Click mechanism",
          what: "A small cam and a spring sit under the push button.",
          why: "Each press rotates the cam. One position locks the cartridge forward; the next releases it, so the pen retracts without a cap.",
        },
        {
          id: "clip",
          name: "Spring-steel clip",
          what: "A thin strip of spring steel attached near the top.",
          why: "It bends to slide over a pocket edge, then clamps the pen in place without needing a separate case.",
        },
        {
          id: "barrel",
          name: "Barrel",
          what: "The outer tube, usually plastic or metal.",
          why: "It protects the ink reservoir and gives your fingers a stable grip. The inside is shaped to guide the cartridge.",
        },
        {
          id: "ink",
          name: "Ink reservoir",
          what: "A narrow tube of ink with a follower plug behind it.",
          why: "The plug keeps the ink from flowing backward, while the ink feeds forward to the ball as you write.",
        },
        {
          id: "spring",
          name: "Return spring",
          what: "A small compression spring around the cartridge.",
          why: "It pushes the cartridge back toward the button. The click cam holds it forward; releasing the cam lets the spring retract the tip.",
        },
        {
          id: "tip",
          name: "Ball and tip",
          what: "A tiny ball, often tungsten carbide, held in a brass cone.",
          why: "The ball rolls against the paper and picks up ink from the reservoir. Capillary action and gravity keep the ink moving.",
        },
      ],
    },
    lock: {
      label: "Padlock",
      parts: [
        {
          id: "shackle",
          name: "Shackle",
          what: "The U-shaped bar, usually hardened steel.",
          why: "It passes through a hasp or chain and resists cutting and prying. One leg pivots or slides out when the lock opens.",
        },
        {
          id: "body",
          name: "Lock body",
          what: "The solid block that holds the cylinder and shackle.",
          why: "It protects the mechanism and carries the force if someone pulls on the shackle.",
        },
        {
          id: "plug",
          name: "Cylinder plug",
          what: "The rotating barrel inside the lock body.",
          why: "It turns only when the correct key lifts every pin to the shear line. That rotation releases the shackle.",
        },
        {
          id: "pins",
          name: "Pin stacks",
          what: "A key pin and a driver pin sit in each chamber, with a small spring above them. Their lengths vary from stack to stack.",
          why: "The key's cuts lift each stack by a different amount until the gap between its key pin and driver pin reaches the shear line, where the plug meets the lock body. When every gap lines up at that line, the plug can turn; if one stack sits too high or too low, it blocks the turn.",
        },
        {
          id: "springs",
          name: "Pin springs",
          what: "Small springs above each pin stack.",
          why: "They push the pins back down when the key is removed, so the lock does not stay open or leave the pins misaligned.",
        },
        {
          id: "keyway",
          name: "Keyway and latch",
          what: "The slot for the key, plus the latch that holds the shackle.",
          why: "The keyway guides the key to the pins. The latch is the final piece that keeps the shackle seated until the plug turns.",
        },
      ],
    },
    bell: {
      label: "Bicycle bell",
      parts: [
        {
          id: "dome",
          name: "Bell dome",
          what: "A thin metal dome with a bright, ringing tone.",
          why: "The dome vibrates when struck. Its size and shape decide the pitch and how long the ring lasts.",
        },
        {
          id: "striker",
          name: "Striker",
          what: "A spring-loaded hammer inside or under the dome.",
          why: "It snaps against the metal when released. A light, fast hit makes a clear ring instead of a dull thud.",
        },
        {
          id: "spring",
          name: "Return spring",
          what: "A small spring that resets the striker or lever.",
          why: "After each ring, the spring pulls the moving parts back so the next press starts from the same place.",
        },
        {
          id: "lever",
          name: "Lever",
          what: "The thumb paddle on the handlebar.",
          why: "It lets you pull the striker back with one finger. The lever ratio turns a small thumb movement into a quick strike.",
        },
        {
          id: "clamp",
          name: "Handlebar clamp",
          what: "A band that grips the handlebar.",
          why: "It keeps the bell from rotating or sliding while still letting you position it within reach of your thumb.",
        },
      ],
    },
  };

  let objectId = "pen";
  let partId = "click";
  const removedByObject = new Map(
    Object.keys(OBJECTS).map((id) => [id, new Set()]),
  );

  function object() {
    return OBJECTS[objectId];
  }

  function part() {
    return object().parts.find((item) => item.id === partId) || object().parts[0];
  }

  function removedSet() {
    return removedByObject.get(objectId);
  }

  function renderParts() {
    el("parts-title").textContent = object().label;
    el("parts").textContent = "";
    for (const item of object().parts) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "part-pill" +
        (item.id === partId ? " is-active" : "") +
        (removedSet().has(item.id) ? " is-out" : "");
      button.dataset.part = item.id;
      button.textContent = item.name;
      button.addEventListener("click", () => selectPart(item.id));
      el("parts").appendChild(button);
    }
  }

  function stageSummary() {
    const removed = removedSet();
    const total = object().parts.length;
    if (removed.size === 0) return "Nothing is out yet. Take out one part at a time.";
    if (removed.size === total) return "All " + total + " parts are out. Pick one or put them all back.";
    return removed.size + " of " + total + " parts are out. Take them out one at a time.";
  }

  function syncStage() {
    const removed = removedSet();
    const total = object().parts.length;
    for (const svg of document.querySelectorAll(".object-svg")) {
      const out = removedByObject.get(svg.dataset.object);
      for (const node of svg.querySelectorAll("[data-part]")) {
        node.classList.toggle("is-removed", out.has(node.dataset.part));
      }
    }
    renderParts();
    const current = part();
    const isOut = removed.has(current.id);
    el("part-toggle").textContent = isOut ? "Put this part back" : "Take out this part";
    el("part-toggle").setAttribute("aria-pressed", String(isOut));
    el("explode").disabled = removed.size === total;
    el("explode").textContent = removed.size === 0
      ? "Take out the first part"
      : removed.size === total
        ? "All parts are out"
        : "Take out the next part";
    el("restore").hidden = removed.size === 0;
  }

  function selectPart(id) {
    partId = id;
    const current = part();
    el("part-name").textContent = current.name;
    el("part-what").textContent = current.what;
    el("part-why").textContent = current.why;
    el("answer").hidden = true;
    el("ask-status").textContent = key()
      ? "Ask Rivet for a connection or an example."
      : "Connect with Pollinations to ask follow-up questions.";
    for (const node of document.querySelectorAll(".object-svg [data-part]")) {
      node.classList.toggle("is-selected", node.dataset.part === id);
    }
    for (const node of document.querySelectorAll(".part-pill")) {
      node.classList.toggle("is-active", node.dataset.part === id);
    }
    const isOut = removedSet().has(current.id);
    el("part-toggle").textContent = isOut ? "Put this part back" : "Take out this part";
    el("part-toggle").setAttribute("aria-pressed", String(isOut));
  }

  function selectObject(id) {
    objectId = id;
    partId = OBJECTS[id].parts[0].id;
    for (const tab of document.querySelectorAll(".tab")) {
      const active = tab.dataset.object === id;
      tab.classList.toggle("is-active", active);
      tab.setAttribute("aria-selected", String(active));
    }
    for (const svg of document.querySelectorAll(".object-svg")) {
      svg.toggleAttribute("hidden", svg.dataset.object !== id);
    }
    el("stage").dataset.object = id;
    syncStage();
    selectPart(partId);
    el("stage-status").textContent = stageSummary();
  }

  function takeOutNext() {
    const next = object().parts.find((item) => !removedSet().has(item.id));
    if (!next) return;
    removedSet().add(next.id);
    partId = next.id;
    syncStage();
    selectPart(partId);
    const total = object().parts.length;
    const left = total - removedSet().size;
    el("stage-status").textContent = left === 0
      ? next.name + " is out — every part is now removed."
      : next.name + " is out (" + removedSet().size + " of " + total + "). " + left + " still inside.";
  }

  function togglePart() {
    const current = part();
    const removed = removedSet();
    if (removed.has(current.id)) {
      removed.delete(current.id);
      syncStage();
      selectPart(partId);
      el("stage-status").textContent =
        current.name + " is back in place (" + removed.size + " of " + object().parts.length + " parts out).";
    } else {
      removed.add(current.id);
      syncStage();
      selectPart(partId);
      const total = object().parts.length;
      el("stage-status").textContent = removed.size === total
        ? current.name + " is out — every part is now removed."
        : current.name + " is out (" + removed.size + " of " + total + " parts out).";
    }
  }

  function restoreAll() {
    removedSet().clear();
    syncStage();
    selectPart(partId);
    el("stage-status").textContent = "Everything is back in place. Take the parts out one at a time.";
  }

  async function askRivet() {
    if (!key()) {
      el("ask-status").textContent = "Connect with Pollinations first — the button is at the top right.";
      return;
    }
    const current = part();
    el("ask").disabled = true;
    el("ask-status").textContent = "Rivet is thinking...";
    el("answer").hidden = true;
    try {
      const response = await fetch("https://gen.pollinations.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          authorization: "Bearer " + key(),
        },
        body: JSON.stringify({
          model: MODEL,
          temperature: 0.5,
          max_tokens: 260,
          messages: [
            {
              role: "system",
              content:
                "You are Rivet, a friendly explainer for an interactive object-teardown app. " +
                "Use only the supplied facts. If the facts do not answer the question, say what is not known. " +
                "Do not invent parts or specifications. Keep it under 110 words and use no markdown.",
            },
            {
              role: "user",
              content:
                "Object: " + object().label + "\nPart: " + current.name +
                "\nWhat it is: " + current.what +
                "\nWhy it works: " + current.why +
                "\nExplain this part to a curious 12-year-old and give one everyday analogy.",
            },
          ],
        }),
      });
      if (!response.ok) throw new Error("HTTP " + response.status);
      const data = await response.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (!text) throw new Error("empty answer");
      el("answer").textContent = text;
      el("answer").hidden = false;
      el("ask-status").textContent = "Rivet used the curated facts above.";
    } catch (error) {
      el("ask-status").textContent = "Rivet could not answer. Try again.";
    } finally {
      el("ask").disabled = false;
    }
  }

  for (const tab of document.querySelectorAll(".tab")) {
    tab.addEventListener("click", () => selectObject(tab.dataset.object));
  }
  for (const node of document.querySelectorAll(".object-svg [data-part]")) {
    node.addEventListener("click", () => selectPart(node.dataset.part));
    node.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        selectPart(node.dataset.part);
      }
    });
  }
  el("explode").addEventListener("click", takeOutNext);
  el("restore").addEventListener("click", restoreAll);
  el("part-toggle").addEventListener("click", togglePart);
  el("ask").addEventListener("click", askRivet);

  selectObject("pen");
})();
