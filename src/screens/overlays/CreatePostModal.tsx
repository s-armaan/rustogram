import { useEffect, useRef, useState } from "react";
import { ME, ME_ID } from "../../data/mock";
import type { Media, PhotoKey } from "../../data/types";
import { Avatar } from "../../components/Avatar";
import { Button } from "../../components/Button";
import { Icon } from "../../components/Icon";
import { IconButton } from "../../components/IconButton";
import { Modal } from "../../components/Modal";
import { mediaBackground, photoBackground } from "../../lib/format";
import { useApp } from "../../state/store";
import styles from "./CreatePostModal.module.css";

const SAMPLES: PhotoKey[] = ["sunset", "ocean", "forest", "dusk", "peach", "ember"];
const MAX_CAPTION = 2200;

/** Figma "Create Post" modal. Step 1: pick media (file, drag-drop or sample). Step 2: caption + share. */
export function CreatePostModal() {
  const { dispatch } = useApp();
  const [media, setMedia] = useState<Media | null>(null);
  const [caption, setCaption] = useState("");
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const objectUrl = useRef<string | null>(null);
  const shared = useRef(false);

  const releaseObjectUrl = () => {
    if (objectUrl.current) URL.revokeObjectURL(objectUrl.current);
    objectUrl.current = null;
  };

  // Free the picked image's object URL if the modal closes without sharing it.
  useEffect(
    () => () => {
      if (!shared.current) releaseObjectUrl();
    },
    [],
  );

  const close = () => dispatch({ type: "overlay", overlay: null });

  const pickFile = (file: File | undefined) => {
    if (!file || !file.type.startsWith("image/")) {
      dispatch({ type: "toast", message: "Please choose an image file." });
      return;
    }
    releaseObjectUrl();
    objectUrl.current = URL.createObjectURL(file);
    setMedia({ kind: "image", src: objectUrl.current });
  };

  const back = () => {
    releaseObjectUrl();
    setMedia(null);
  };

  const share = () => {
    if (!media) return;
    shared.current = true;
    dispatch({
      type: "addPost",
      post: { id: `u${Date.now()}`, userId: ME_ID, media, caption: caption.trim(), likes: 0, comments: 0, time: "now", type: "photo" },
    });
  };

  return (
    <Modal onClose={close} width={960} height={640} label="Create new post">
      <div className={styles.root}>
        <header className={styles.header}>
          {media ? <IconButton icon="chevron-left" label="Back" onClick={back} /> : <span className={styles.headerSpacer} />}
          <h2 className={styles.title}>Create new post</h2>
          <Button variant="text" disabled={!media} onClick={share}>
            Share
          </Button>
        </header>

        {!media ? (
          <div
            className={`${styles.drop} ${dragging ? styles.dragging : ""}`}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              pickFile(e.dataTransfer.files[0]);
            }}
          >
            <Icon name="image" size={64} strokeWidth={1.5} />
            <p className={styles.dropTitle}>Drag photos here</p>
            <Button onClick={() => fileRef.current?.click()}>Select from computer</Button>
            <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
            <p className={styles.or}>Or start with a sample</p>
            <div className={styles.samples}>
              {SAMPLES.map((key) => (
                <button key={key} type="button" className={styles.sample} style={{ background: photoBackground(key) }} aria-label={`Use ${key} sample`} onClick={() => setMedia({ kind: "gradient", key })} />
              ))}
            </div>
          </div>
        ) : (
          <div className={styles.compose}>
            <div className={styles.preview} style={{ background: mediaBackground(media) }} role="img" aria-label="Post preview" />
            <div className={styles.details}>
              <div className={styles.user}>
                <Avatar photo={ME.photo} size="s" />
                <span className={styles.handle}>{ME.handle}</span>
              </div>
              <textarea
                className={styles.caption}
                value={caption}
                maxLength={MAX_CAPTION}
                placeholder="Write a caption…"
                aria-label="Caption"
                onChange={(e) => setCaption(e.target.value)}
              />
              <p className={styles.count}>
                {caption.length.toLocaleString("en-US")}/{MAX_CAPTION.toLocaleString("en-US")}
              </p>
              {["Add location", "Accessibility", "Advanced settings"].map((row) => (
                <button key={row} type="button" className={styles.row}>
                  {row}
                  <Icon name="chevron-down" size={20} />
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}
