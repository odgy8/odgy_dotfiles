return {
	"rcarriga/nvim-notify",
	config = function()
		require("notify").setup({
			background_colour = "#000000",
			stages = "fade",
			timeout = 3000,
			render = "default",
			icons = {
				ERROR = "",
				WARN = "",
				INFO = "",
				DEBUG = "",
				TRACE = "✎",
			},
			-- Correct positioning configuration
			top_down = false, -- This makes notifications stack from bottom up
			-- Control horizontal position (default is right side)
			-- 0 is left, 1 is right
			on_open = function(win)
				vim.api.nvim_win_set_config(win, {
					relative = "editor",
					row = vim.o.lines - 5, -- Position near bottom
					col = vim.o.columns - 1, -- Position at right
					anchor = "se", -- Southeast anchor
				})
			end,
		})
	end,
}
