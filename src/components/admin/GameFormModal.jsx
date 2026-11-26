
import React, { useState, useEffect } from "react";
import Modal from "../common/Modal";
import { CATEGORIES } from "../../data/categories";
import {
  Plus,
  Trash2,
  Save,
  Upload,
  Link2,
  FileArchive
} from "lucide-react";

const INITIAL_FORM = {
  title: "",
  category: "arcade",
  shortDescription: "",
  fullDescription: "",
  thumbnail:
    "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80",
  banner:
    "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1600&q=80",
  gameUrl: "",
  gameFile: null,
  sourceType: "zip",
  developer: "Arcade Zone Studios",
  featured: false,
  isPopular: false,
  isNew: true,
  tagsString: "Arcade, Retro, Fast",
  controls: [
    { key: "Arrow Keys", action: "Steer" },
    { key: "Spacebar", action: "Jump" }
  ]
};

const inputClass =
  "w-full bg-cyber-navy border border-cyber-border rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-neon-cyan";

const labelClass =
  "block text-xs font-orbitron font-bold text-gray-300 uppercase mb-1";

const GameFormModal = ({
  isOpen,
  onClose,
  onSave,
  initialData = null
}) => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const isEditing = Boolean(initialData);

  useEffect(() => {
    if (!isOpen) return;

    setError("");
    setSaving(false);

    if (initialData) {
      setFormData({
        ...INITIAL_FORM,
        ...initialData,
        gameFile: null,
        sourceType:
          initialData.storageType === "hosted"
            ? "hosted"
            : initialData.storageType === "upload"
              ? "uploaded"
              : "local",
        tagsString: (initialData.tags || []).join(", "),
        controls: initialData.controls || INITIAL_FORM.controls
      });
    } else {
      setFormData({
        ...INITIAL_FORM,
        controls: INITIAL_FORM.controls.map((control) => ({
          ...control
        }))
      });
    }
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value
    }));
  };

  const handleSourceChange = (sourceType) => {
    setError("");

    setFormData((previous) => ({
      ...previous,
      sourceType,
      gameFile: null,
      gameUrl:
        sourceType === "hosted"
          ? previous.gameUrl.startsWith("https://")
            ? previous.gameUrl
            : ""
          : sourceType === "local"
            ? previous.gameUrl
            : ""
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".zip")) {
      setError("Please select a ZIP archive.");
      e.target.value = "";
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      setError("ZIP file must be smaller than 50 MB.");
      e.target.value = "";
      return;
    }

    if (file.size === 0) {
      setError("The selected ZIP file is empty.");
      e.target.value = "";
      return;
    }

    setError("");

    setFormData((previous) => ({
      ...previous,
      gameFile: file
    }));
  };

  const handleControlChange = (index, field, value) => {
    setFormData((previous) => {
      const updated = [...previous.controls];

      updated[index] = {
        ...updated[index],
        [field]: value
      };

      return {
        ...previous,
        controls: updated
      };
    });
  };

  const addControlRow = () => {
    setFormData((previous) => ({
      ...previous,
      controls: [
        ...previous.controls,
        { key: "", action: "" }
      ]
    }));
  };

  const removeControlRow = (index) => {
    setFormData((previous) => ({
      ...previous,
      controls: previous.controls.filter(
        (_, i) => i !== index
      )
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!formData.title.trim()) {
      setError("Game title is required.");
      return;
    }

    if (!formData.shortDescription.trim()) {
      setError("Short description is required.");
      return;
    }

    // New game validation
    if (!isEditing) {
      if (
        formData.sourceType === "zip" &&
        !formData.gameFile
      ) {
        setError("Please select a ZIP game archive.");
        return;
      }

      if (
        formData.sourceType === "hosted" &&
        !/^https:\/\/.+/i.test(formData.gameUrl.trim())
      ) {
        setError("Enter a valid HTTPS game URL.");
        return;
      }
    }

    // Hosted game editing validation
    if (
      isEditing &&
      formData.sourceType === "hosted" &&
      !/^https:\/\/.+/i.test(formData.gameUrl.trim())
    ) {
      setError("Enter a valid HTTPS game URL.");
      return;
    }

    const tags = formData.tagsString
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);

    const category = CATEGORIES.find(
      (item) => item.id === formData.category
    );

    const payload = {
      title: formData.title.trim(),
      category: formData.category,
      categoryName: category
        ? category.name
        : formData.category,
      shortDescription: formData.shortDescription.trim(),
      fullDescription: formData.fullDescription.trim(),
      thumbnail: formData.thumbnail.trim(),
      banner: formData.banner.trim(),
      developer: formData.developer.trim(),
      featured: formData.featured,
      isPopular: formData.isPopular,
      isNew: formData.isNew,
      tags,
      controls: formData.controls.filter(
        (control) => control.key.trim() || control.action.trim()
      )
    };

    if (isEditing) {
      if (formData.sourceType === "hosted") {
        payload.gameUrl = formData.gameUrl.trim();
      }

      // Preserve existing local/uploaded game URL.
      if (formData.sourceType === "local") {
        payload.gameUrl = initialData.gameUrl;
      }

      if (formData.sourceType === "uploaded") {
        payload.gameUrl = initialData.gameUrl;
      }
    } else if (formData.sourceType === "zip") {
      payload.gameFile = formData.gameFile;
    } else if (formData.sourceType === "hosted") {
      payload.gameUrl = formData.gameUrl.trim();
    }

    try {
      setSaving(true);

      await onSave(payload);

      onClose();
    } catch (saveError) {
      console.error("Game save error:", saveError);

      setError(
        saveError.message ||
          "Unable to save game. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={saving ? () => {} : onClose}
      title={
        isEditing
          ? `EDIT GAME: ${initialData.title}`
          : "ADD NEW GAME TO ARCADE"
      }
      maxWidth="max-w-2xl"
    >
      <form
        onSubmit={handleSubmit}
        className="space-y-4 max-h-[75vh] overflow-y-auto pr-2"
      >
        {/* Game title and category */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              Game Title *
            </label>

            <input
              type="text"
              name="title"
              required
              maxLength={100}
              value={formData.title}
              onChange={handleChange}
              placeholder="e.g. Cyber Brick Breaker"
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Category *
            </label>

            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={`${inputClass} cursor-pointer`}
            >
              {CATEGORIES.map((category) => (
                <option
                  key={category.id}
                  value={category.id}
                >
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Game source selection */}
        <div className="space-y-3">
          <label className={labelClass}>
            Game Source
          </label>

          {!isEditing && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleSourceChange("zip")}
                className={`p-4 rounded-xl border text-left transition ${
                  formData.sourceType === "zip"
                    ? "border-neon-cyan bg-neon-cyan/10"
                    : "border-cyber-border bg-cyber-navy"
                }`}
              >
                <FileArchive className="w-6 h-6 text-neon-cyan mb-2" />

                <span className="block text-sm font-bold text-white">
                  ZIP Upload
                </span>

                <span className="block text-xs text-gray-400 mt-1">
                  Upload an HTML game archive
                </span>
              </button>

              <button
                type="button"
                onClick={() => handleSourceChange("hosted")}
                className={`p-4 rounded-xl border text-left transition ${
                  formData.sourceType === "hosted"
                    ? "border-neon-pink bg-neon-pink/10"
                    : "border-cyber-border bg-cyber-navy"
                }`}
              >
                <Link2 className="w-6 h-6 text-neon-pink mb-2" />

                <span className="block text-sm font-bold text-white">
                  Hosted Game URL
                </span>

                <span className="block text-xs text-gray-400 mt-1">
                  Connect an existing HTTPS game
                </span>
              </button>
            </div>
          )}

          {/* ZIP upload */}
          {!isEditing && formData.sourceType === "zip" && (
            <div className="p-4 rounded-xl border border-dashed border-neon-cyan/50 bg-cyber-navy/60">
              <label className={labelClass}>
                Select Game ZIP *
              </label>

              <input
                type="file"
                accept=".zip,application/zip"
                onChange={handleFileChange}
                className="w-full text-xs text-gray-300 file:mr-3 file:rounded-lg file:border-0 file:bg-neon-cyan file:px-4 file:py-2 file:text-black file:font-bold hover:file:bg-neon-pink"
              />

              {formData.gameFile && (
                <div className="mt-3 flex items-center gap-2 text-neon-green text-xs">
                  <FileArchive className="w-4 h-4" />

                  <span>
                    {formData.gameFile.name}
                    {" "}(
                    {(formData.gameFile.size / 1024 / 1024).toFixed(2)}
                    {" "}MB)
                  </span>
                </div>
              )}

              <p className="text-[11px] text-gray-400 mt-3">
                Maximum upload: 50 MB. Your ZIP must contain an
                index.html game entry point.
              </p>
            </div>
          )}

          {/* Hosted URL */}
          {(
            (!isEditing && formData.sourceType === "hosted") ||
            (isEditing && formData.sourceType === "hosted")
          ) && (
            <div>
              <label className={labelClass}>
                Hosted Game HTTPS URL *
              </label>

              <input
                type="url"
                name="gameUrl"
                required
                value={formData.gameUrl}
                onChange={handleChange}
                placeholder="https://example.com/game/index.html"
                className={`${inputClass} font-mono text-xs`}
              />

              <p className="text-[11px] text-gray-400 mt-1">
                Enter a public HTTPS URL. The hosting website
                must permit embedding in an iframe.
              </p>
            </div>
          )}

          {/* Existing local/uploaded game */}
          {isEditing &&
            formData.sourceType !== "hosted" && (
              <div className="p-3 rounded-lg bg-cyber-navy border border-cyber-border">
                <p className="text-xs text-gray-300 font-bold">
                  Existing game source
                </p>

                <p className="text-xs text-neon-cyan font-mono break-all mt-2">
                  {initialData.gameUrl}
                </p>

                <p className="text-[11px] text-gray-500 mt-2">
                  {formData.sourceType === "uploaded"
                    ? "This uploaded game's files remain unchanged when you edit its metadata."
                    : "This built-in game remains in your existing public games folder."}
                </p>
              </div>
            )}
        </div>

        {/* Thumbnail and banner */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              Thumbnail URL *
            </label>

            <input
              type="url"
              name="thumbnail"
              required
              value={formData.thumbnail}
              onChange={handleChange}
              placeholder="https://..."
              className={inputClass}
            />
          </div>

          <div>
            <label className={labelClass}>
              Banner URL
            </label>

            <input
              type="url"
              name="banner"
              value={formData.banner}
              onChange={handleChange}
              placeholder="https://..."
              className={inputClass}
            />
          </div>
        </div>

        {/* Short description */}
        <div>
          <label className={labelClass}>
            Short Description *
          </label>

          <input
            type="text"
            name="shortDescription"
            required
            maxLength={180}
            value={formData.shortDescription}
            onChange={handleChange}
            placeholder="Punchy game overview..."
            className={inputClass}
          />
        </div>

        {/* Full description */}
        <div>
          <label className={labelClass}>
            Full Description
          </label>

          <textarea
            name="fullDescription"
            rows={3}
            value={formData.fullDescription}
            onChange={handleChange}
            placeholder="Detailed game lore, gameplay mechanics..."
            className={inputClass}
          />
        </div>

        {/* Developer */}
        <div>
          <label className={labelClass}>
            Developer
          </label>

          <input
            type="text"
            name="developer"
            value={formData.developer}
            onChange={handleChange}
            className={inputClass}
          />
        </div>

        {/* Tags */}
        <div>
          <label className={labelClass}>
            Tags (Comma separated)
          </label>

          <input
            type="text"
            name="tagsString"
            value={formData.tagsString}
            onChange={handleChange}
            placeholder="Cyberpunk, 3D, Racing"
            className={inputClass}
          />
        </div>

        {/* Controls */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label className={labelClass}>
              Controls & Key Bindings
            </label>

            <button
              type="button"
              onClick={addControlRow}
              className="text-xs text-neon-cyan hover:underline flex items-center gap-1 font-orbitron"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Key
            </button>
          </div>

          <div className="space-y-2">
            {formData.controls.map((control, index) => (
              <div
                key={index}
                className="flex gap-2 items-center"
              >
                <input
                  type="text"
                  placeholder="e.g. Spacebar"
                  value={control.key}
                  onChange={(e) =>
                    handleControlChange(
                      index,
                      "key",
                      e.target.value
                    )
                  }
                  className="w-1/3 bg-cyber-navy border border-cyber-border rounded px-2.5 py-1 text-xs text-white"
                />

                <input
                  type="text"
                  placeholder="e.g. Jump / Shoot"
                  value={control.action}
                  onChange={(e) =>
                    handleControlChange(
                      index,
                      "action",
                      e.target.value
                    )
                  }
                  className="flex-1 bg-cyber-navy border border-cyber-border rounded px-2.5 py-1 text-xs text-white"
                />

                {formData.controls.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeControlRow(index)}
                    className="p-1 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Badges */}
        <div className="p-3 rounded-lg bg-cyber-navy/80 border border-cyber-border flex flex-wrap gap-6">
          {[
            {
              name: "featured",
              label: "Featured",
              color: "accent-pink-500"
            },
            {
              name: "isPopular",
              label: "Popular / Hot",
              color: "accent-yellow-400"
            },
            {
              name: "isNew",
              label: "New Release",
              color: "accent-green-400"
            }
          ].map((item) => (
            <label
              key={item.name}
              className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-gray-200"
            >
              <input
                type="checkbox"
                name={item.name}
                checked={formData[item.name]}
                onChange={handleChange}
                className={`w-4 h-4 ${item.color}`}
              />

              <span>{item.label}</span>
            </label>
          ))}
        </div>

        {/* Error */}
        {error && (
          <div className="p-3 rounded-lg border border-red-500/40 bg-red-500/10 text-red-300 text-xs">
            {error}
          </div>
        )}

        {/* Actions */}
        <div className="pt-4 border-t border-cyber-border flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="px-4 py-2 rounded-lg bg-cyber-navy border border-cyber-border text-gray-300 hover:text-white font-orbitron text-xs font-bold disabled:opacity-50"
          >
            CANCEL
          </button>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2 rounded-lg bg-gradient-to-r from-neon-purple to-neon-pink hover:from-neon-pink hover:to-neon-cyan text-white font-orbitron text-xs font-bold tracking-wider shadow-neon-pink flex items-center gap-2 disabled:opacity-50"
          >
            {saving ? (
              <>
                <span className="animate-spin">◌</span>
                SAVING...
              </>
            ) : (
              <>
                {formData.sourceType === "zip" && !isEditing ? (
                  <Upload className="w-4 h-4" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                SAVE TO REGISTRY
              </>
            )}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default GameFormModal;
