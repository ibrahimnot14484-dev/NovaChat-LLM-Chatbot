import numpy as np

import clipper as c


def test_finds_the_loud_moment():
    levels = np.full(1200, -35.0)
    levels[800:810] = -12
    moments = c.pick_moments(c.excitement(levels), 600, 3, 30)
    assert len(moments) == 1
    start, end, _ = moments[0]
    assert start < 400 < 405 < end


def test_heatmap_intro_is_ignored():
    heat = [{"start_time": i * 6, "end_time": i * 6 + 6, "value": v}
            for i, v in enumerate([1.0] + [0.1] * 59 + [0.9] + [0.1] * 39)]
    start, end, _ = c.pick_moments(c.excitement(np.full(1200, -30.0), heat), 600, 1, 30)[0]
    assert start < 363 < end


def test_moments_do_not_overlap():
    rng = np.random.default_rng(1)
    m = sorted(c.pick_moments(rng.random(2000), 1000, 8, 30))
    assert len(m) == 8
    assert all(a[1] <= b[0] + 1 for a, b in zip(m, m[1:]))


def test_caption_text_cannot_inject_styling():
    ass = c.build_ass([c.Word(0, 1, r"{\b1}hi")], 2, "fit", "a\nDialogue: {x}")
    assert r"{\b1}" not in ass.lower()
    assert ass.count("\nDialogue:") == 2


def test_layouts():
    assert c.choose_layout((100, 800, 150, 150), 1920, 1080) == "split"
    assert c.choose_layout((800, 300, 400, 400), 1920, 1080) == "face"
    assert c.choose_layout(None, 1920, 1080) == "fit"
    assert c.choose_layout(None, 1080, 1920) == "vertical"


def test_browser_login_is_opt_in(monkeypatch):
    monkeypatch.delenv("CLIPPER_BROWSER", raising=False)
    assert "cookiesfrombrowser" not in c.LinkSource._opts()
    monkeypatch.setenv("CLIPPER_BROWSER", "firefox")
    assert c.LinkSource._opts()["cookiesfrombrowser"] == ("firefox",)


def test_colab_explains_a_blocked_site():
    import pytest
    pytest.importorskip("IPython")
    import colab
    assert "website" in colab.explain(RuntimeError("Sign in to confirm you're not a bot"))
    assert colab.explain(RuntimeError("other")) == "other"
