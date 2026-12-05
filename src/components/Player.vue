<template>
  <APlayer
    v-if="playList[0]"
    ref="player"
    :audio="playList"
    :autoplay="store.playerAutoplay"
    :theme="theme"
    :autoSwitch="false"
    :loop="store.playerLoop"
    :order="store.playerOrder"
    :volume="volume"
    :showLrc="true"
    :listFolded="listFolded"
    :listMaxHeight="listMaxHeight"
    :noticeSwitch="false"
    @play="onPlay"
    @pause="onPause"
    @timeupdate="onTimeUp"
    @error="loadMusicError"
  />
  <p v-else class="player-status">{{ statusText }}</p>
</template>

<script setup>
import { MusicOne, PlayWrong } from "@icon-park/vue-next";
import { getPlayerList } from "@/api";
import { playerErrorMessage } from "@/api/playerSource.js";
import { mainStore } from "@/store";
import APlayer from "@worstone/vue-aplayer";

const store = mainStore();

// 获取播放器 DOM
const player = ref(null);

// 歌曲播放列表
const playList = ref([]);

// 歌曲播放项
const playIndex = ref(0);

// 歌单状态：loading | ready | empty | error
const listState = ref("loading");
// 状态文案，供加载失败/空歌单时展示
const statusText = ref("歌单加载中");

let abortController = null;
let disposed = false;

const setListState = (state, text = "") => {
  listState.value = state;
  statusText.value = text;
  store.musicIsOk = state === "ready";
};

// 只有真实播放器实例存在且歌单可用时，控件才生效
const isReady = () => listState.value === "ready" && Boolean(player.value) && playList.value.length > 0;

// 配置项
const props = defineProps({
  // 主题色
  theme: {
    type: String,
    default: "#efefef",
  },
  // 默认音量
  volume: {
    type: Number,
    default: 0.7,
    validator: (value) => {
      return value >= 0 && value <= 1;
    },
  },
  // 歌曲服务器 ( netease-网易云, tencent-qq音乐 )
  songServer: {
    type: String,
    default: "netease", //'netease' | 'tencent'
  },
  // 播放类型 ( song-歌曲, playlist-播放列表, album-专辑, search-搜索, artist-艺术家 )
  songType: {
    type: String,
    default: "playlist",
  },
  // id
  songId: {
    type: String,
    default: "7452421335",
  },
  // 列表是否默认折叠
  listFolded: {
    type: Boolean,
    default: false,
  },
  // 列表最大高度
  listMaxHeight: {
    type: Number,
    default: 420,
  },
});

const listHeight = computed(() => {
  return props.listMaxHeight + "px";
});

// 初始化播放器
const loadList = async () => {
  disposed = false;
  abortController?.abort();
  abortController = new AbortController();
  setListState("loading", "歌单加载中");
  try {
    const songs = await getPlayerList(props.songServer, props.songType, props.songId, {
      signal: abortController.signal,
    });
    if (disposed) return;
    playList.value = songs;
    playIndex.value = 0;
    setListState("ready");
    console.log("音乐加载完成", songs.length);
  } catch (error) {
    if (disposed || error?.name === "AbortError") return;
    console.error(error);
    const message = playerErrorMessage(error);
    setListState("error", message);
    ElMessage({
      message,
      grouping: true,
      icon: h(PlayWrong, {
        theme: "filled",
        fill: "#efefef",
      }),
    });
  }
};

onMounted(() => {
  nextTick(loadList);
});

onBeforeUnmount(() => {
  disposed = true;
  abortController?.abort();
  store.musicIsOk = false;
});

// 播放
const onPlay = () => {
  if (!isReady()) return;
  playIndex.value = player.value.aplayer.index;
  // 播放状态
  store.setPlayerState(player.value.audioRef.paused);
  // 储存播放器信息
  const current = playList.value[playIndex.value];
  if (!current) return;
  store.setPlayerData(current.name, current.artist);
  ElMessage({
    message: store.getPlayerData.name + " - " + store.getPlayerData.artist,
    grouping: true,
    icon: h(MusicOne, {
      theme: "filled",
      fill: "#efefef",
    }),
  });
};

// 暂停
const onPause = () => {
  if (!isReady()) return;
  store.setPlayerState(player.value.audioRef.paused);
};

// 音频时间更新事件
const onTimeUp = () => {
  if (!isReady()) return;
  let lyrics = player.value?.aplayer?.lyrics?.[playIndex.value];
  let lyricIndex = player.value?.aplayer?.lyricIndex;
  if (!lyrics || !lyrics[lyricIndex]) {
    return;
  }
  let lrc = lyrics[lyricIndex][1];
  if (lrc === "Loading") {
    lrc = "歌词加载中";
  } else if (lrc === "Not available") {
    lrc = "歌词加载失败";
  }
  store.setPlayerLrc(lrc);
};

// 切换播放暂停事件
const playToggle = () => {
  if (!isReady()) return;
  player.value.toggle();
};

// 切换音量事件
const changeVolume = (value) => {
  if (!isReady()) return;
  player.value.setVolume(value, false);
};

// 切换上下曲
const changeSong = (type) => {
  if (!isReady()) return;
  type === 0 ? player.value.skipBack() : player.value.skipForward();
  nextTick(() => {
    if (isReady()) player.value.play();
  });
};

// 切换歌曲列表状态
const toggleList = () => {
  if (!isReady()) return;
  player.value.toggleList();
};

// 加载音频错误
const loadMusicError = () => {
  const current = playList.value[playIndex.value];
  const name = current?.name || "当前歌曲";
  const notice =
    playList.value.length > 1 ? "播放出错，可手动切换下一首" : "播放歌曲出现错误";
  ElMessage({
    message: notice,
    grouping: true,
    icon: h(PlayWrong, {
      theme: "filled",
      fill: "#EFEFEF",
      duration: 2000,
    }),
  });
  console.error("播放歌曲: " + name + " 出现错误");
};

// 暴露子组件方法
defineExpose({ playToggle, changeVolume, changeSong, toggleList, isReady, listState, statusText });
</script>

<style lang="scss" scoped>
.player-status {
  margin: 0;
  padding: 24px 0;
  font-size: 14px;
  color: #efefef;
  text-align: center;
}

.aplayer {
  width: 80%;
  border-radius: 6px;
  font-family: "HarmonyOS_Regular", sans-serif !important;
  :deep(.aplayer-body) {
    background-color: transparent;
    .aplayer-pic {
      display: none;
    }
    .aplayer-info {
      margin-left: 0;
      background-color: #ffffff40;
      border-color: transparent !important;
      .aplayer-music {
        flex-grow: initial;
        margin-bottom: 2px;
        overflow: initial;
        .aplayer-title {
          font-size: 16px;
          margin-right: 6px;
        }
        .aplayer-author {
          color: #efefef;
        }
      }
      .aplayer-lrc {
        text-align: left;
        margin: 7px 0 6px 6px;
        height: 44px;
        mask: linear-gradient(
          #fff 15%,
          #fff 85%,
          hsla(0deg, 0%, 100%, 0.6) 90%,
          hsla(0deg, 0%, 100%, 0)
        );
        -webkit-mask: linear-gradient(
          #fff 15%,
          #fff 85%,
          hsla(0deg, 0%, 100%, 0.6) 90%,
          hsla(0deg, 0%, 100%, 0)
        );
        &::before,
        &::after {
          display: none;
        }
        p {
          color: #efefef;
        }
        .aplayer-lrc-current {
          font-size: 0.95rem;
          margin-bottom: 4px !important;
        }
      }
      .aplayer-controller {
        display: none;
      }
    }
  }
  :deep(.aplayer-list) {
    margin-top: 6px;
    height: v-bind(listHeight);
    background-color: transparent;
    ol {
      &::-webkit-scrollbar-track {
        background-color: transparent;
      }
      li {
        border-color: transparent;
        &.aplayer-list-light {
          background: #ffffff40;
          border-radius: 6px;
        }
        &:hover {
          background: #ffffff26 !important;
          border-radius: 6px !important;
        }
        .aplayer-list-index,
        .aplayer-list-author {
          color: #efefef;
        }
      }
    }
  }
}
</style>
